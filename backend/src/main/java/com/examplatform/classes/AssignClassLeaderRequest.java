package com.examplatform.classes;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record AssignClassLeaderRequest(@NotNull @Positive Long userId) {}
