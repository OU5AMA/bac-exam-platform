package com.examplatform.classes;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ClassChatMessageRequest(@NotBlank @Size(max = 500) String content) {}
