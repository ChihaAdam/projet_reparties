package com.projetreparties.gateway.error;

import com.projetreparties.gateway.dto.ErrorResponse;

import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;
import javax.ws.rs.ext.ExceptionMapper;
import javax.ws.rs.ext.Provider;

@Provider
public class ApiExceptionMapper implements ExceptionMapper<ApiException> {
    static final MediaType JSON_UTF8 = MediaType.APPLICATION_JSON_TYPE.withCharset("UTF-8");

    @Override
    public Response toResponse(ApiException exception) {
        return Response.status(exception.getStatus())
                .type(JSON_UTF8)
                .entity(new ErrorResponse(exception.getCode(), exception.getMessage()))
                .build();
    }
}
