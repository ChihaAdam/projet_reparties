package com.projetreparties.gateway.error;

import com.projetreparties.gateway.dto.ErrorResponse;

import java.util.logging.Level;
import java.util.logging.Logger;
import javax.ws.rs.core.Response;
import javax.ws.rs.ext.ExceptionMapper;
import javax.ws.rs.ext.Provider;

@Provider
public class UnexpectedExceptionMapper implements ExceptionMapper<Exception> {
    private static final Logger LOGGER = Logger.getLogger(UnexpectedExceptionMapper.class.getName());

    @Override
    public Response toResponse(Exception exception) {
        LOGGER.log(Level.SEVERE, "Unhandled exception in gateway", exception);
        return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                .type(ApiExceptionMapper.JSON_UTF8)
                .entity(new ErrorResponse(ErrorCodes.INTERNAL_ERROR, "Erreur interne"))
                .build();
    }
}
