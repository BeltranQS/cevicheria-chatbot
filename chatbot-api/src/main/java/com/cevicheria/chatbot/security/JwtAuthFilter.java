
package com.cevicheria.chatbot.security;

import io.jsonwebtoken.JwtException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final UserDetailsService userDetailsService;

    public JwtAuthFilter(
            JwtUtil jwtUtil,
            UserDetailsService userDetailsService) {

        this.jwtUtil = jwtUtil;
        this.userDetailsService = userDetailsService;
    }

    // No aplicar JWT en registro, login ni solicitudes OPTIONS.
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {

        String path = request.getServletPath();

        return path.startsWith("/api/auth/")
                || "OPTIONS".equalsIgnoreCase(request.getMethod());
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String header = request.getHeader("Authorization");

        // Si no hay token, continuar.
        // Spring Security decidirá si la ruta es pública o protegida.
        if (header == null || header.isBlank()) {
            filterChain.doFilter(request, response);
            return;
        }

        // Verificar formato Bearer.
        if (!header.startsWith("Bearer ")) {
            response.sendError(
                    HttpServletResponse.SC_UNAUTHORIZED,
                    "Formato de token no válido."
            );
            return;
        }

        String token = header.substring(7).trim();

        if (token.isEmpty()) {
            response.sendError(
                    HttpServletResponse.SC_UNAUTHORIZED,
                    "El token JWT está vacío."
            );
            return;
        }

        try {

            // Validar token.
            if (!jwtUtil.validarToken(token)) {
                response.sendError(
                        HttpServletResponse.SC_UNAUTHORIZED,
                        "Token JWT inválido o expirado."
                );
                return;
            }

            // Evitar autenticar dos veces.
            if (SecurityContextHolder.getContext().getAuthentication() == null) {

                String correo = jwtUtil.obtenerCorreo(token);

                UserDetails usuario =
                        userDetailsService.loadUserByUsername(correo);

                if (!usuario.isEnabled()) {
                    response.sendError(
                            HttpServletResponse.SC_UNAUTHORIZED,
                            "Usuario deshabilitado."
                    );
                    return;
                }

                UsernamePasswordAuthenticationToken autenticacion =
                        new UsernamePasswordAuthenticationToken(
                                usuario,
                                null,
                                usuario.getAuthorities()
                        );

                autenticacion.setDetails(
                        new WebAuthenticationDetailsSource()
                                .buildDetails(request)
                );

                SecurityContextHolder.getContext()
                        .setAuthentication(autenticacion);
            }

        } catch (UsernameNotFoundException e) {

            SecurityContextHolder.clearContext();

            response.sendError(
                    HttpServletResponse.SC_UNAUTHORIZED,
                    "Usuario no encontrado."
            );
            return;

        } catch (JwtException | IllegalArgumentException e) {

            SecurityContextHolder.clearContext();

            response.sendError(
                    HttpServletResponse.SC_UNAUTHORIZED,
                    "Token JWT inválido o expirado."
            );
            return;
        }

        filterChain.doFilter(request, response);
    }
}
