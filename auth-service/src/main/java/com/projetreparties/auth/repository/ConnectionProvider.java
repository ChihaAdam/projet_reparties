package com.projetreparties.auth.repository;

import java.sql.Connection;
import java.sql.SQLException;

@FunctionalInterface
public interface ConnectionProvider {
    Connection get() throws SQLException;
}
