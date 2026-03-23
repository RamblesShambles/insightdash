from fastapi.responses import JSONResponse


def error_response(status_code: int, detail: str) -> JSONResponse:
    return JSONResponse(status_code=status_code, content={"detail": detail})


def not_found(resource: str = "Resource") -> JSONResponse:
    return error_response(404, f"{resource} not found")


def not_implemented(detail: str = "Not implemented") -> JSONResponse:
    return error_response(501, detail)
