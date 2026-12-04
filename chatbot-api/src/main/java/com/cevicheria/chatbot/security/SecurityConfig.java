
package com.cevicheria.chatbot.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http

                // =====================================
                // CONFIGURACIÓN GENERAL
                // =====================================

                .csrf(csrf -> csrf.disable())

                .cors(Customizer.withDefaults())

                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                // =====================================
                // REGLAS DE AUTORIZACIÓN
                // =====================================

                .authorizeHttpRequests(auth -> auth

                        // Permitir solicitudes CORS.
                        .requestMatchers(
                                HttpMethod.OPTIONS,
                                "/**"
                        ).permitAll()

                        // =====================================
                        // AUTENTICACIÓN
                        // =====================================

                        .requestMatchers(
                                "/api/auth/**"
                        ).permitAll()

                        // =====================================
                        // ESTADO DEL SERVIDOR
                        // =====================================

                        .requestMatchers(
                                "/api/estado"
                        ).permitAll()

                        // =====================================
                        // CATÁLOGO PÚBLICO: CATEGORÍAS
                        // =====================================

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/categorias",
                                "/api/categorias/**"
                        ).permitAll()

                        // =====================================
                        // CATÁLOGO PÚBLICO: PRODUCTOS
                        // =====================================

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/productos",
                                "/api/productos/**"
                        ).permitAll()

                        // Consultar catálogo con fotografías.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/catalogo/productos",
                                "/api/catalogo/productos/**"
                        ).permitAll()

                        // Visualizar fotografías almacenadas.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/uploads/**"
                        ).permitAll()

                        // =====================================
                        // ADMINISTRACIÓN DE CATEGORÍAS
                        // ADMINISTRADOR Y PERSONAL
                        // =====================================

                        .requestMatchers(
                                "/api/categorias",
                                "/api/categorias/**"
                        ).hasAnyRole(
                                "ADMINISTRADOR",
                                "PERSONAL"
                        )

                        // =====================================
                        // ADMINISTRACIÓN DE PRODUCTOS
                        // SOLO ADMINISTRADOR
                        // =====================================

                        .requestMatchers(
                                "/api/productos",
                                "/api/productos/**"
                        ).hasRole("ADMINISTRADOR")

                        // =====================================
                        // PEDIDOS
                        // =====================================

                        // Consultar pedidos propios del cliente.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/pedidos/mis-pedidos"
                        ).hasRole("CLIENTE")

                        // Registrar pedidos: solamente clientes.
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/pedidos/registrar"
                        ).hasRole("CLIENTE")

                        // Listar todos los pedidos.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/pedidos"
                        ).hasAnyRole(
                                "ADMINISTRADOR",
                                "PERSONAL"
                        )

                        // Cotizar delivery.
                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/pedidos/*/delivery"
                        ).hasAnyRole(
                                "ADMINISTRADOR",
                                "PERSONAL"
                        )

                        // Actualizar estado del pedido.
                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/pedidos/*/estado"
                        ).hasAnyRole(
                                "ADMINISTRADOR",
                                "PERSONAL"
                        )

                        // Consultar pedido, detalles e historial.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/pedidos/*",
                                "/api/pedidos/*/detalles",
                                "/api/pedidos/*/historial"
                        ).hasAnyRole(
                                "ADMINISTRADOR",
                                "PERSONAL",
                                "CLIENTE"
                        )

                        // =====================================
                        // CLIENTES
                        // =====================================

                        // Perfil del cliente autenticado.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/clientes/mi-perfil"
                        ).hasRole("CLIENTE")

                        // Listar y consultar clientes.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/clientes",
                                "/api/clientes/*",
                                "/api/clientes/*/pedidos"
                        ).hasAnyRole(
                                "ADMINISTRADOR",
                                "PERSONAL"
                        )

                        // Actualizar datos de clientes.
                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/clientes/*"
                        ).hasAnyRole(
                                "ADMINISTRADOR",
                                "PERSONAL"
                        )

                        // =====================================
                        // GESTIÓN DE USUARIOS
                        // SOLO ADMINISTRADOR
                        // =====================================

                        .requestMatchers(
                                "/api/usuarios/**"
                        ).hasRole("ADMINISTRADOR")

                        // =====================================
                        // RESTO DE ENDPOINTS
                        // =====================================

                        .requestMatchers("/api/chatbot/**").permitAll()

                        .anyRequest().authenticated()
                )

                // =====================================
                // FILTRO JWT
                // =====================================

                .addFilterBefore(
                        jwtAuthFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }

    // =====================================
    // CODIFICACIÓN DE CONTRASEÑAS
    // =====================================

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // =====================================
    // ADMINISTRADOR DE AUTENTICACIÓN
    // =====================================

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration configuration
    ) throws Exception {

        return configuration.getAuthenticationManager();
    }
}
