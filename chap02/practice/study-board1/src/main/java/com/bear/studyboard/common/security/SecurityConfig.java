package com.bear.studyboard.common.security;

import com.bear.studyboard.common.security.handler.JwtAccessDeniedHandler;
import com.bear.studyboard.common.security.handler.JwtAuthenticationEntryPoint;
import com.bear.studyboard.common.security.jwt.JwtAuthenticationFilter;
import com.bear.studyboard.common.security.jwt.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtTokenProvider jwtTokenProvider;
    private final JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint;
    private final JwtAccessDeniedHandler jwtAccessDeniedHandler;

    @Bean // 변환된 SecurityFilterChain 객체를 Spring Bean으로 등록
    public SecurityFilterChain securityFilterChain(HttpSecurity http, JwtTokenProvider jwtTokenProvider, AuthenticationEntryPoint authenticationEntryPoint, AccessDeniedHandler accessDeniedHandler) {
        http
                .csrf(AbstractHttpConfigurer::disable) // CSRF 끄기
                // 요청 URL에 대한 접근 권한 설정
                // 모든 요청은 로그인 한 사용자만 접근 할 수 있음
                // 브라우저 기본 로그인 화면, Basic 인증 팝업을 사용하지 않는다.
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)
                // 서버는 로그인 상태를 기억하지 않음 (JSESSIONID 안 만들기)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                // 주소별 규칙,
                // 위에서부터 차례로 검사하고, 처음 맞는 규칙 하나만 적용
                .authorizeHttpRequests(auth -> auth
                        /* 공통 */
                        // permitAll : 모든 요청을 허용한다.
                        .requestMatchers("/error").permitAll()
                        .requestMatchers("/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**").permitAll() // 스웨거 관련
                        /* 회원 */
                        .requestMatchers(HttpMethod.POST, "/api/auth/login").permitAll() // 로그인 -> 인증 전에 호출
                        .requestMatchers(HttpMethod.POST, "/api/members").permitAll() // 회원가입
                        .requestMatchers(HttpMethod.GET, "/api/auth/me").authenticated() // authenticated() : 로그인한 사용자만 허용
                        /* 카테고리 */
                        // 1. 모든 카테고리 목록 조회 -> 모두 허용
                        .requestMatchers(HttpMethod.GET, "/api/categories").permitAll()
//                        // 2. 카테고리 등록은 ADMIN 권한이 있어야 허용(제외)
//                        .requestMatchers(HttpMethod.POST, "/api/categories").hasRole("ADMIN")
                        /* 게시글 댓글, 문제 */
                        // 1. AI 문제 생성 기능은 ADMIN만 가능
                        .requestMatchers(HttpMethod.POST, "/api/posts/*/quizzes").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/posts").authenticated()
                        // 2. 게시글 목록, 상세, 댓글, 문제조회 아무나 가능하다.
                        .requestMatchers(HttpMethod.GET, "/api/posts", "/api/posts/**").permitAll()
                        // 그 외는 인증된 대상들만 사용 가능 -> 일반적으로 맨 아래 작성 -> 맨 위에 작성하면 모든 권한을 허용하게 됨
                        .anyRequest().permitAll())
                // 필터에서 거절할 때 쓸 응답
                // -> 컨트롤러까지 안가서 Exception이 발생하기 때문에 ApiExceptionHandler가 처리할 수 없음
                // 따라서 Security Filter 단계에서 발생한 에외를 처리하기 위한 핸들러 등록이 필요함
                .exceptionHandling(exception -> exception
                        .authenticationEntryPoint(authenticationEntryPoint)
                        .accessDeniedHandler(accessDeniedHandler))
                // JWT 필터 인증 처리
                // JWT 필터가 UsernamePasswordAuthenticationFilter 앞에 위치하게 설정
                .addFilterBefore(new JwtAuthenticationFilter(jwtTokenProvider), UsernamePasswordAuthenticationFilter.class); //addFilterBefore(추가할 내용, (기존에 있던 내용인데) 추가 다음에 올 내용)
        return http.build();
    }

    // 비밀번호 암호화, 로그인 인증할 때 PasswordEncoder를 사용하는데 같은 Bean을 사용하도록
    // 인증관련 설정을 한 곳에 모으기 위해서 SecurityConfig에다가 빈 등록
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // UserDetailsService, PasswordEncoder 두 클래스의 빈이 있으면
    // Spring이 DaoAuthenticationProvider, ProviderManger를 만들어줌
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) {
        // Spring이 인증 Provider를 구성하게 함
        return configuration.getAuthenticationManager();
    }
}
