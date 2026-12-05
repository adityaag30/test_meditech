"""Seed endpoint for retrieving pre-configured state data from JSON files.

This endpoint serves pre-saved state data from JSON files stored in the seed_data directory.
It's used for initializing the application with predefined states or test data.

Only files actually supplied by the application are available. The starter's empty
state.json is not a populated product dataset.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/seed", include_in_schema=False)

# Directory where seed JSON files are stored
SEED_DATA_DIR = Path(__file__).resolve().parents[1] / "seed_data"


@router.get(
    "/{filename}",
    summary="Get a stored JSON document",
    description="""
    Retrieves pre-saved state data from a JSON file.

    This endpoint retrieves stored application state documents.

    **Supported files:**
    - `state.json` - Application-supplied state document; initially an empty object
    - Any custom `.json` file placed in the seed_data directory

    **Security:**
    - Path traversal protection ensures files are read only from seed_data directory
    - Only `.json` files are allowed
    """,
    responses={
        200: {
            "description": "Successfully retrieved the document",
            "content": {
                "application/json": {
                    "example": {"state": {}}
                }
            },
        },
        400: {
            "description": "Invalid filename (must end with .json) or invalid path",
            "content": {
                "application/json": {"example": {"detail": "Filename must end with .json"}}
            },
        },
        404: {
            "description": "File not found",
            "content": {
                "application/json": {
                    "example": {"detail": "File 'unknown.json' not found"}
                }
            },
        },
        500: {
            "description": "Server error reading or parsing the file",
            "content": {
                "application/json": {
                    "example": {"detail": "Failed to parse JSON file 'invalid.json'"}
                }
            },
        },
    },
)
async def get_seed_data(filename: str) -> dict[str, Any]:
    """
    Get a stored JSON document.

    This endpoint serves pre-saved state data from JSON files.
    For example:
    - /api/seed/state.json returns the supplied state.json document

    Args:
        filename: The name of the JSON file to retrieve (e.g., "state.json").
                  Must end with .json extension.

    Returns:
        Dict containing the state data from the JSON file.

    Raises:
        HTTPException: 400 if filename doesn't end with .json or path is invalid
        HTTPException: 404 if the file doesn't exist
        HTTPException: 500 if file cannot be read or parsed
    """
    # Validate filename ends with .json
    if not filename.endswith(".json"):
        raise HTTPException(status_code=400, detail="Filename must end with .json")

    # Construct the full file path
    file_path = SEED_DATA_DIR / filename

    # Security check: ensure file is within seed data directory (prevent path traversal)
    try:
        file_path.resolve().relative_to(SEED_DATA_DIR.resolve())
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid file path") from None

    # Check if file exists
    if not file_path.exists():
        raise HTTPException(status_code=404, detail=f"File '{filename}' not found")

    # Read and return the JSON file
    try:
        with open(file_path, "r", encoding="utf-8") as f:
            loaded = json.load(f)
    except json.JSONDecodeError as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse JSON file '{filename}'") from e
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Failed to read file '{filename}': {str(e)}"
        ) from e

    # A top-level array or scalar would violate the documented dict[str, Any] shape.
    if not isinstance(loaded, dict):
        raise HTTPException(
            status_code=500, detail=f"File '{filename}' must contain a JSON object"
        )
    data: dict[str, Any] = loaded
    return data


__all__ = ["router"]
