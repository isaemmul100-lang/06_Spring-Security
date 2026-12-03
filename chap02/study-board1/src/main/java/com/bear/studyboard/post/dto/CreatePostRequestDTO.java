package com.bear.studyboard.post.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class CreatePostRequestDTO {

    private String title;
    @JsonAlias("body")
    private String content;
    private Long categoryId;
//    private Long authorId; // 작성자 ID -> 인증된 사용자만 post를 만들 수 있게 만들거라 받을 필요 없어짐
    private String referenceUrl;
}
