package com.projetreparties.gateway.error;

public class ApiException extends RuntimeException {
    private static final long serialVersionUID = 1L;

    private final int status;
    private final String code;

    public ApiException(int status, String code, String message) {
        super(message);
        this.status = status;
        this.code = code;
    }

    public static ApiException validation(String message) {
        return new ApiException(400, ErrorCodes.VALIDATION_ERROR, message);
    }

    public static ApiException internal(String message) {
        return new ApiException(500, ErrorCodes.INTERNAL_ERROR, message);
    }

    public int getStatus() {
        return status;
    }

    public String getCode() {
        return code;
    }
}
