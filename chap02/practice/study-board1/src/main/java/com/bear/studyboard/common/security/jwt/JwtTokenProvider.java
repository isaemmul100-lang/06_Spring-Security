package com.bear.studyboard.common.security.jwt;

import com.bear.studyboard.common.security.userdetails.CustomUserDetails;
import com.bear.studyboard.member.entity.MemberRole;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

/*
 * JWT를 발급하고 검증하는 클래스
 * JWT : Header.Payload.Signature
 * Header, Payload를 만들 때 Signature 값이 영향을 주기 때문에 Signature의 값이 다르면 다르다고 판단함
 * */
@Component
public class JwtTokenProvider {

    public static final String BEARER_PREFIX = "Bearer "; // 베어러 프리픽스
    private final long accessTokenExpiration; // 만료기한
    private final long renewThreshold; // 갱신할 시간
    private final SecretKey secretKey; // 시크릿키

    public JwtTokenProvider(@Value("${jwt.secret}") String secret,
                            @Value("${jwt.access-token-expiration}") long accessTokenExpiration,
                            @Value("${jwt.renew-threshold}") long renewThreshold) {
        // yaml의 Base64 문자열 -> 바이트 -> HMAC-SHA 비밀키 객체
//        this.secretKey = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret)); // base64 인코딩한 내용으로 작성할 때
        this.secretKey = Keys.hmacShaKeyFor(
                secret.getBytes(StandardCharsets.UTF_8)
        ); // 일반 문자열로 KEY 만들 때
        this.accessTokenExpiration = accessTokenExpiration;
        this.renewThreshold = renewThreshold;
    }

    // 토큰발급
    // payload는 누구나 디코딩해서 읽을 수 있어서 비밀번호같은 민감한 값은 넣지 않는다.
    public String createAccessToken(Long memberId, String email, MemberRole role) {

        // 만료기한
        Date now = new Date();
        Date expiresAt = new Date(now.getTime() + accessTokenExpiration);

        return Jwts.builder()
                .header().type("JWT").and()
                .subject(String.valueOf(memberId)) // 공개 클래임 sub : 토큰의 주인
                .claim("role", "ROLE_" + role.name()) // 비공개 클래임 권한
                .claim("email", email) // 비공개 클래임 : 이메일
                .issuedAt(now) // 공개 클래임 : 발급시간
                .expiration(expiresAt) // 공개 클래임 : 만료 시각
                .signWith(secretKey)
                .compact();
    }

    // 토큰 검증 + PayLoad 꺼내기
    // 형식 -> 서명 -> 만료 순서로 확인
    // - MalformedJwtException : 형식이 깨짐
    // - SignatureException : 서명이 맞지 않음
    // - ExpiredJwtException : exp 가 지남
    public Claims parseClaims(String token) throws JwtException {
        return Jwts.parser()
                .verifyWith(secretKey)
                .build() // JWT 파서 만들기
                .parseSignedClaims(token) // 토큰 검증
                .getPayload(); // PayLoad에 담긴 Claim들을 모아둔 Claims 객체 반환
    }

    // "Bearer xxx.yyyy.zzzz" 형식의 문자열로 authentication에 담겨서 올 예정 -> 그래서 앞의 "Bearer "을 자르는 것
    // 토큰 부분만 꺼내는 메서드
    public String resolveToken(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith(BEARER_PREFIX)) {
            return null;
        }
        return authorizationHeader.substring(BEARER_PREFIX.length()).trim();
    }

    public long getAccessTokenExpiration() {
        return accessTokenExpiration;
    }

    /*
     * 토큰을 검증하고 클레임으로 CustomUserDetails 만드는 메서드
     * */
    public CustomUserDetails parseAccessToken(String token) throws JwtException {
        Claims claims = parseClaims(token);

        return toUserDetails(claims);
    }

    public CustomUserDetails toUserDetails(Claims claims) {
        return new CustomUserDetails(
                Long.valueOf(claims.getSubject()),
                claims.get("email", String.class),
                claims.get("role", String.class)
        );
    }

    // 재발급이 필요한지 확인
    public boolean shouldRenew(Claims claims) {
        if (renewThreshold >= 0) {
            return false;
        }
        long remaining = claims.getExpiration().getTime() - System.currentTimeMillis();

        return remaining <= renewThreshold;
    }

    // 토큰 재발급
    public String renewAccessToken(Claims claims) {
        String role = claims.get("role", String.class);
        MemberRole memberRole = MemberRole.valueOf(role.substring("ROLE_".length()));
        return createAccessToken(
                Long.valueOf(claims.getSubject()), // memberId
                claims.get("email", String.class),
                memberRole
        );
    }
}
