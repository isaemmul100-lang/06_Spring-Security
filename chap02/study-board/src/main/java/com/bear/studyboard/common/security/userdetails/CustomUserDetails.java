package com.bear.studyboard.common.security.userdetails;

import com.bear.studyboard.member.entity.Member;
import lombok.Getter;
import org.jspecify.annotations.Nullable;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

/**
 * Spring Security가 알아듣는 사용자 모양으로 Member를 감싸기
 * 엔티티를 그대로 가져오는게 아니라 필요한 값 작성한다.
 */
@Getter
public class CustomUserDetails implements UserDetails {

    private final Long memberId;
    private final String email;
    private final String password;
    private final String role;      // MemberEntity에서는 ADMIN, MEMBER
    private final boolean withdrawn;

    // 로그인 -> ID, PW 확인 -> 회원정보 (ENTITY형태) -> CustomUserDetails 형태로 변경
    public CustomUserDetails(Member member) {
        this.memberId = member.getId();
        this.email = member.getEmail();
        this.password = member.passwordHash();
        // Spring Security 관례에 맞춰 ROLE_ 를 붙인다.
        this.role = "ROLE_" + member.getMemberRole().name();
        this.withdrawn = member.getDrawnAt() != null;
    }

    // JwtdAutehnticationFilter가 토큰의 클레임만으로 만드는 사용자
    // DB를 조회하지 않아서 PW가 없음
    public CustomUserDetails(Long memberId, String email, String role) {
        this.memberId = memberId;
        this.email = email;
        this.password = null;
        this.role = role;
        this.withdrawn = false;
    }

    // 사용자의 권한목록
    // 여기서 return 되는 값으로(권한목록) security 인가 설정이 된다.
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority(role));
    }

    // Spring Security 에서의 username = 로그인 아이디 (사용자 한명을 식별할 수 있는 필드)
    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public @Nullable String getPassword() {
        return password;
    }


    // 탈퇴한 회원은 사용할 수 없는 계정으로 보게함 -> 로그인시 disabledException
    @Override
    public boolean isEnabled() {
        return !withdrawn;
    }
}
