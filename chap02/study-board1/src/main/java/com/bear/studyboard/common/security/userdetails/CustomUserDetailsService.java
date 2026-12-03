package com.bear.studyboard.common.security.userdetails;

import com.bear.studyboard.member.entity.Member;
import com.bear.studyboard.member.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

/*
 * 우리 DB에 접근하는 방법을 Security가 모름
 * UserDetails 정보를 찾아오면 -> 비밀번호 비교는 Provider가 할 예정
 * */
@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final MemberRepository memberRepository;

//    @Override
//    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
//
//        Member member = memberRepository.findByEmail(email)
//                .orElseThrow(() -> new UsernameNotFoundException("회원을 찾을 수 없습니다 : " + email));
//
//        CustomUserDetails customUserDetails = new CustomUserDetails(member);
//
//        return customUserDetails;
//    }

    // 위 아래 동일 코드

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        return memberRepository.findByEmail(email)
                .map(CustomUserDetails::new)
                .orElseThrow(()->new UsernameNotFoundException("회원을 찾을 수 없습니다 : " + email));
    }
}
