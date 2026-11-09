export class AppError extends Error {
    constructor(
        public readonly statusCode: number,
        message: string,
        public readonly code: string = 'APP_ERROR',
    ) {
        super(message);
        this.name = this.constructor.name;
        Object.setPrototypeOf(this, new.target.prototype);
        Error.captureStackTrace(this, this.constructor);
    }
}

export class BadRequestError extends AppError {
    constructor(message = 'Bad request', code = 'BAD_REQUEST') {
        super(400, message, code);
    }
}

export class UnauthorizedError extends AppError {
    constructor(message = 'Unauthorized', code = 'UNAUTHORIZED') {
        super(401, message, code);
    }
}

export class ForbiddenError extends AppError {
    constructor(message = 'Forbidden', code = 'FORBIDDEN') {
        super(403, message, code);
    }
}

export class NotFoundError extends AppError {
    constructor(message = 'Not found', code = 'NOT_FOUND') {
        super(404, message, code);
    }
}

export class ConflictError extends AppError {
    constructor(message = 'Conflict', code = 'CONFLICT') {
        super(409, message, code);
    }
}

export class UnprocessableError extends AppError {
    constructor(message = 'Unprocessable request', code = 'UNPROCESSABLE') {
        super(422, message, code);
    }
}

export class BadGatewayError extends AppError {
    constructor(message = 'Bad gateway', code = 'BAD_GATEWAY') {
        super(502, message, code);
    }
}

export class ServiceUnavailableError extends AppError {
    constructor(message = 'Service unavailable', code = 'SERVICE_UNAVAILABLE') {
        super(503, message, code);
    }
}
