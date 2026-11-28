package com.projetreparties.gateway.error;

import com.projetreparties.gateway.dto.ErrorResponse;

import java.util.logging.Level;
import java.util.logging.Logger;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;
import javax.ws.rs.ext.ExceptionMapper;
import javax.ws.rs.ext.Provider;

@Provider
public class ApiExceptionMapper implements ExceptionMapper<ApiException> {
    private static final Logger LOGGER = Logger.getLogger(ApiExceptionMapper.class.getName());
    static final MediaType JSON_UTF8 = MediaType.APPLICATION_JSON_TYPE.withCharset("UTF-8");

    @Override
    public Response toResponse(ApiException exception) {
        Level level = exception.getStatus() >= 500 ? Level.WARNING : Level.INFO;
        LOGGER.log(level, "API error {0} {1}: {2}",
                new Object[]{exception.getStatus(), exception.getCode(), exception.getMessage()});
        return Response.status(exception.getStatus())
                .type(JSON_UTF8)
                .entity(new ErrorResponse(exception.getCode(), exception.getMessage()))
                .build();
    }
}
