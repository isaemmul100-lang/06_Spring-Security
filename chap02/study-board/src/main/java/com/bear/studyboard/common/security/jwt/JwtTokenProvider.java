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

/**
 * JWT를 발급하고 검증하는 클래스
 */
@Component
public class JwtTokenProvider {

    public static final String BEARER_PREFIX = "Bearer "; // 베어러 프리픽스
    private final long accessTokenExpiration; // 만료기한
    private final long renewThreshold; //
    private final SecretKey secretKey;  // 시크릿키

    public JwtTokenProvider(@Value("${jwt.secret}") String secret,
                            @Value("${jwt.access-token-expiration}") long accessTokenExpiration,
                            @Value("${jwt.renew-threshold}") long renewThreshold) {

        // yaml 의 Base64 문자열 -> 바이트 -> HMAC-SHA 비밀키 객체
//        this.secretKey = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret)); // base64 인코딩한 내용으로 작성할때
        this.secretKey = Keys.hmacShaKeyFor(
                secret.getBytes(StandardCharsets.UTF_8)
        ); // 일반 문자열로 KEY만들때
        this.accessTokenExpiration = accessTokenExpiration;
        this.renewThreshold = renewThreshold;
    }

    // 토큰발급
    // payload는 누구나 디코딩해서 읽을 수 있어서 비밀번호같은 민감한 값으 넣지 않는다.
    public String createAccessToken(Long memberId, String email, MemberRole role) {

        // 만료기한
        Date now = new Date();
        Date expiresAt = new Date(now.getTime() + accessTokenExpiration);

        return Jwts.builder()
                .header().type("JWT").and()
                .subject(String.valueOf(memberId)) // 공개클리임 sub : 토큰의 주인
                .claim("role", "ROLE_" + role.name()) // 비공개 클래임 권한
                .claim("email", email) // 비공게 클레임 이메일
                .issuedAt(now) // 공개클레임 : 발급 시간
                .expiration(expiresAt) // 공개클레임 : 만료 시각
                .signWith(secretKey)
                .compact();
    }

    // 토큰 검증 + PayLoad 꺼내기
    // 형식 -> 서명 -> 만료 순서로 확인
    // - MalformedJwtException : 형식이 깨짐
    // - SignatureException : 서명이 맞지않음
    // - ExipredJwtException : exp 가 지남
    public Claims parseClaims(String token) throws JwtException {
        return Jwts.parser()
                .verifyWith(secretKey)
                .build()// JWT 파서 만들기
                .parseSignedClaims(token) // 토큰 검증
                .getPayload(); // PayLoad에 담긴 Claim들을 모아놓은 Claims객체 반환
    }

    // "Bearer xxx.yyyy.zzzz" 형식의 문자열로 authentication에 담겨서 올 예정
    // 토큰부분만 꺼내는 메서드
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
     * 토큰을 검증하고 클레임으로 CustonUserDetails 만드는 메서드
     * */
    public CustomUserDetails parseAccessToken(String token) throws JwtException {
        Claims claims = parseClaims(token);

        return toUserDetails(claims);
    }

    // 재사용을 위한 메서드
    // 검증된 클레임으로 사용자 만듦
    public CustomUserDetails toUserDetails(Claims claims) {
        return new CustomUserDetails(
                Long.valueOf(claims.getSubject()),
                claims.get("email", String.class),
                claims.get("role", String.class)
        );
    }

    /*
    * 남은 시간이 갱신 기준 이하이면 true (갱신 판단)
    * true면 토큰 바꿔야함
    * */
    public boolean shouldRenew(Claims claims) {
        if(renewThreshold <= 0) {
            return false;
        }
        // 남은 시간 계산
        long remaining = claims.getExpiration().getTime() - System.currentTimeMillis();

        return remaining <= renewThreshold;
    }

    /*
    * 기존 토큰의 정보 -> 새로운 토큰을 만들기
    * */
    public String renewAccessToken(Claims claims) {
        String role = claims.get("role", String.class); // "ROLE_USER"
        MemberRole memberRole = MemberRole.valueOf(role.substring("ROLE_".length())); // "USER"

        return createAccessToken( // 기존에 있던 토큰 생성 메서드
                Long.valueOf(claims.getSubject()), // memberId
                claims.get("email", String.class),
                memberRole
        );
    }
}
