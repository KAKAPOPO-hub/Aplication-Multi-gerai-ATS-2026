import { Response } from "express";

type ErrorResponse = {
  status: number;
  body: {
    success: false;
    message: string;
  };
};

function getDatabaseErrorCode(error: unknown): string | undefined {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    return error.code;
  }

  return undefined;
}

export function getControllerErrorResponse(error: unknown): ErrorResponse {
  const code = getDatabaseErrorCode(error);

  if (code === "23505") {
    return {
      status: 409,
      body: {
        success: false,
        message: "A record with the same unique value already exists",
      },
    };
  }

  if (code === "23503") {
    return {
      status: 409,
      body: {
        success: false,
        message: "Operation conflicts with related data",
      },
    };
  }

  return {
    status: 500,
    body: {
      success: false,
      message: "Internal server error",
    },
  };
}

export function sendControllerError(
  res: Response,
  error: unknown,
  context: string,
) {
  console.error(`${context}:`, error);
  const response = getControllerErrorResponse(error);
  return res.status(response.status).json(response.body);
}
