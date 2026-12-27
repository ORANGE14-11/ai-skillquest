package dev.skillquest.api.common;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {
  private ResponseEntity<Map<String, Object>> body(HttpStatus status, String code, String message, HttpServletRequest req) {
    Map<String, Object> map = new LinkedHashMap<>();
    map.put("timestamp", Instant.now()); map.put("status", status.value()); map.put("code", code);
    map.put("message", message); map.put("path", req.getRequestURI());
    return ResponseEntity.status(status).body(map);
  }
  @ExceptionHandler(ApiException.class) ResponseEntity<?> api(ApiException e, HttpServletRequest r) { return body(e.getStatus(), e.getCode(), e.getMessage(), r); }
  @ExceptionHandler(MethodArgumentNotValidException.class) ResponseEntity<?> validation(MethodArgumentNotValidException e, HttpServletRequest r) {
    Map<String, String> fields = new LinkedHashMap<>();
    for (FieldError fe : e.getBindingResult().getFieldErrors()) fields.put(fe.getField(), fe.getDefaultMessage());
    var response = body(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Please correct the marked fields.", r);
    response.getBody().put("fields", fields); return response;
  }
  @ExceptionHandler(AccessDeniedException.class) ResponseEntity<?> denied(AccessDeniedException e, HttpServletRequest r) { return body(HttpStatus.FORBIDDEN, "FORBIDDEN", "You do not have permission for this action.", r); }
  @ExceptionHandler(MaxUploadSizeExceededException.class) ResponseEntity<?> upload(MaxUploadSizeExceededException e, HttpServletRequest r) { return body(HttpStatus.PAYLOAD_TOO_LARGE, "FILE_TOO_LARGE", "Files must be 5 MB or smaller.", r); }
  @ExceptionHandler(Exception.class) ResponseEntity<?> other(Exception e, HttpServletRequest r) {
    org.slf4j.LoggerFactory.getLogger(getClass()).error("Unhandled API error", e);
    return body(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR", "An unexpected error occurred.", r);
  }
}
