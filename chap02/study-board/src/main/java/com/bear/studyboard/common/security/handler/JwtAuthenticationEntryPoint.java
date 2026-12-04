package com.bear.studyboard.common.security.handler;

import com.bear.studyboard.common.dto.ApiResponse;
import com.bear.studyboard.common.error.ErrorCode;
import com.bear.studyboard.common.error.ErrorResponseDTO;
import com.bear.studyboard.common.security.jwt.JwtAuthenticationFilter;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;

/*
* 인증이 필요한 주소에 인증 없이 왔을 경우
* - 예외가 발생했을때 마지막 지점 => 여기서 응답
*
* // 인증단계의 필터에서 예외가 발생하면 처리해주는 EntryPoint 진입점-> 인증처리
* */
@Component
@RequiredArgsConstructor
@Slf4j
public class JwtAuthenticationEntryPoint implements AuthenticationEntryPoint {

    // Java객체를 JSON으로 변환시킬 수 있는 Jackson클래스
    private final ObjectMapper objectMapper; // 객체를 문자열로 변환

    @Override
    public void commence(HttpServletRequest request, HttpServletResponse response, AuthenticationException authException) throws IOException, ServletException {

        Object jwtError = request.getAttribute(JwtAuthenticationFilter.JWT_ERROR_ATTRIBUTE);
        // jwtError에 담겨있는 값이 ErrorCode이면 code변수로 변환해 사용하고, 아니면 기본값으로 UNAUTHROIZED 를 사용한다.
        ErrorCode errorCode = jwtError instanceof ErrorCode code ? code : ErrorCode.UNAUTHORIZED;

        log.info("===========> EntryPint errorcode.getMessage() : {}", errorCode.getMessage());
        log.info("===========> EntryPint errorcode.getMessage() : {}", errorCode.toString());

        String detail = switch (errorCode) {
            case EXPIRED_TOKEN -> "토큰이 만료되었습니다. 다시 로그인해주세요";
            case INVALID_TOKEN -> "토큰이 위조되었거나 형식이 잘못되었습니다.";
            default -> "Authorization: Bearer {accessToken} 헤더를 보내주세요";
        };

        ApiResponse<ErrorResponseDTO> body = ApiResponse.of(
                errorCode.getHttpStatus(), errorCode.getMessage(), ErrorResponseDTO.of(errorCode, detail));

        response.setStatus(errorCode.getHttpStatus().value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        // 객체를 문자열(JSON)로 변환시켜 작성함.
        response.getWriter().write(objectMapper.writeValueAsString(body));
    }
}
