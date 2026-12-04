package com.bear.studyboard.common.security.jwt;

import com.bear.studyboard.member.entity.MemberRole;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.security.SignatureException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import io.jsonwebtoken.io.Decoders;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

import static org.assertj.core.api.AssertionsForClassTypes.assertThat;
import static org.assertj.core.api.AssertionsForClassTypes.assertThatThrownBy;

class JwtTokenProviderTest {

    private static final String SECRET = "솔트룩스LLM과정화이팅!!!";
    private static final String OTHER_SECRET = "다른시크릿입니다LLM과정화이팅!!!";
    private static final long ONE_HOUR = 3600000L;
    private static final long RENEW_TIME = 600000L;

    private final JwtTokenProvider jwtTokenProvider = new JwtTokenProvider(SECRET, ONE_HOUR, RENEW_TIME);

    @Test
    void createToken() {
        String token = jwtTokenProvider.createAccessToken(1L, "user@gmail.com", MemberRole.ADMIN);
        System.out.println("token = " + token);
    }

    @Test
    void validateToken() {
        String token = jwtTokenProvider.createAccessToken(1L, "user@gmail.com", MemberRole.ADMIN);
        System.out.println("token = " + token);

        Claims claims = jwtTokenProvider.parseClaims(token);

        assertThat(claims.getSubject()).isEqualTo("1");
        System.out.println("claims.getSubject() = " + claims.getSubject());
        assertThat(claims.get("email", String.class)).isEqualTo("user@gmail.com");
        System.out.println("claims.get(\"email\", String.class) = " + claims.get("email", String.class));
    }

    @Test
    @DisplayName("Payload는 암호화가 아니라 인코딩이다 -> 비밀키 없이 누구든 읽을 수 있다.")
    void  payloadEncoding() {
        String token = jwtTokenProvider.createAccessToken(1L, "user@gmail.com", MemberRole.ADMIN);

        String payloadJson = decode(token.split("\\.")[1]);
        System.out.println("payloadJson = " + payloadJson);
    }

    // base64로 인코딩된 문자열을 다시 디코딩 하는 메서드
    private String decode(String base64Url) {
        return new String(Base64.getUrlDecoder().decode(base64Url), StandardCharsets.UTF_8);
    }

    // JWT에서 Payload는 읽고 수정이 가능하지만 -> 비밀키없이 올바른 서명을 다시 만들 수 없다.
    @Test
    @DisplayName("PayLoad를 고쳐보기")
    void  tamperedToken() {
        // 토큰생성
        String token = jwtTokenProvider.createAccessToken(1L, "user@gmail.com", MemberRole.ADMIN);
        
        // . 기준으로 나눔 (Header, payload, sign)
        String[] parts = token.split("\\.");
        
        // 페이로드에 담긴 내용을 변경함
        String tamperedPayload = decode(parts[1]).replace("ROLE_ADMIN", "ROLE_USER");

        // 페이로드를 일부 수정한 새로운 토큰
        String tamperedToken = parts[0] + "." + encode(tamperedPayload) + "." + parts[2]; // 서명은 그대로
        
        System.out.println("payloadJson = " +  tamperedToken);

        Claims claims = jwtTokenProvider.parseClaims(tamperedToken);
        System.out.println("claims = " + claims.getSubject());
    }

    private String encode(String tamperedPayload) {
        // 일반문자열 -> Base64로 인코딩
        // Payload가 변경되는것에 따라 올바른 서명으로 다시 생성해야함.
        // 올바른 서명 -> payload가 변경되면 서버가 계산한 서명 -> HMAC(secretKey, Header + "." + Payload)
        return Base64.getUrlEncoder().withoutPadding().encodeToString(tamperedPayload.getBytes(StandardCharsets.UTF_8));
    }


    @Test
    void otherSecretToken() {

        // 원본과 서명이 다름
        JwtTokenProvider otherTokenProvider = new JwtTokenProvider(OTHER_SECRET, ONE_HOUR, RENEW_TIME);

        // 다른서명으로 만든토큰
        String token = otherTokenProvider.createAccessToken(1L, "user@gmail.com", MemberRole.ADMIN);

        // 원래 서명으로만든 프로바이더를 이용한 검증
        assertThatThrownBy(() -> jwtTokenProvider.parseClaims(token))
                .isInstanceOf(SignatureException.class);
    }

}