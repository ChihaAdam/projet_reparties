package com.projetreparties.gateway.error;

import com.projetreparties.gateway.dto.ErrorResponse;

import javax.ws.rs.core.Response;
import javax.ws.rs.ext.ExceptionMapper;
import javax.ws.rs.ext.Provider;

@Provider
public class UnexpectedExceptionMapper implements ExceptionMapper<Exception> {
    @Override
    public Response toResponse(Exception exception) {
        return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                .type(ApiExceptionMapper.JSON_UTF8)
                .entity(new ErrorResponse(ErrorCodes.INTERNAL_ERROR, "Erreur interne"))
                .build();
    }
}
