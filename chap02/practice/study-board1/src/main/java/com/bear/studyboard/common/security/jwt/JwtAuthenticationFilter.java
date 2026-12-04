package com.bear.studyboard.common.security.jwt;

import com.bear.studyboard.common.error.ErrorCode;
import com.bear.studyboard.common.security.userdetails.CustomUserDetails;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Date;

/*
 * JwtAuthenticationFilter
 * - 이 요청을 보낸 사람이 누구인지만 알려준다.
 * - Http 요청 헤더의 Authorization 토큰을 검증해서, 인증된 사용자를 SecurityContextHolder에 넣는 역할
 * */
// OncePerRequestFilter : 하나의 HTTP 요청 당 필터가 한 번만 실행 되도록 보장하는 추상 클래스
@RequiredArgsConstructor
@Slf4j
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    // 토큰이 잘못된 걸 전달할 때 사용할 request 객체의 속성 이름
    public static final String JWT_ERROR_ATTRIBUTE = "jwtError";
    public static final String NEW_ACCESS_TOKEN_HEADER = "New-Access-Token";

    private final JwtTokenProvider jwtTokenProvider;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {

        // bearer가 붙은 상태
        String bearerToken = request.getHeader(HttpHeaders.AUTHORIZATION);

        // JWT만 추출
        String token = jwtTokenProvider.resolveToken(bearerToken);

        // 토큰이 있으면 동작할 내용
        if (token != null) {
            try {
                // 토큰의 클레임으로 CustomUserDetails 만들기
//                CustomUserDetails user = jwtTokenProvider.parseAccessToken(token);

                Claims claims = jwtTokenProvider.parseClaims(token);

                CustomUserDetails user = jwtTokenProvider.toUserDetails(claims);

                // 인증 후 토큰
                UsernamePasswordAuthenticationToken authentication = UsernamePasswordAuthenticationToken.authenticated(user, null, user.getAuthorities());

                // 인증 정보 넣기
                SecurityContext context = SecurityContextHolder.createEmptyContext();
                context.setAuthentication(authentication);
                SecurityContextHolder.setContext(context);

                if(jwtTokenProvider.shouldRenew(claims)) {
                    String renewToken = jwtTokenProvider.renewAccessToken(claims);
                    response.setHeader(NEW_ACCESS_TOKEN_HEADER, renewToken);
                }

            } catch (ExpiredJwtException exception) {
                log.info("=====================> ExpiredJwtException 발생함");
                // 토큰이 만료되었을 때
                request.setAttribute(JWT_ERROR_ATTRIBUTE, ErrorCode.EXPIRED_TOKEN);
            } catch (JwtException | IllegalArgumentException exception) {
                log.info("=====================> exception 발생함 : {}", exception.toString());
                // 토큰이 유효하지 않을 때
                request.setAttribute(JWT_ERROR_ATTRIBUTE, ErrorCode.INVALID_TOKEN);
            }
        }

        // 다음 필터로 전달
        filterChain.doFilter(request, response);
    }
}
