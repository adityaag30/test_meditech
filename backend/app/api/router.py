"""Aggregate API router."""

from fastapi import APIRouter

from app.api import (
    abstracting_statistics,
    abstracts,
    accounts,
    cc_exclusion,
    coder_capacity,
    conversion,
    dbchangelog,
    dictionaries,
    gems,
    grade,
    grouper_routines,
    health,
    main_menu,
    mass_edit,
    parameters,
    record_locator,
    reference,
    registration,
    report_prompts,
    schema,
    seed,
    selection_files,
    sql,
    state,
    state_v2,
    submission_desktop,
    system_status,
    test_patients,
)

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(health.status_router)
api_router.include_router(state.router)
api_router.include_router(state_v2.router)
api_router.include_router(seed.router)
api_router.include_router(dbchangelog.router)
api_router.include_router(grade.router)
api_router.include_router(sql.router)
api_router.include_router(schema.router)
api_router.include_router(dictionaries.router)
api_router.include_router(reference.router)
api_router.include_router(reference.users_router)
api_router.include_router(reference.staff_router)
api_router.include_router(coder_capacity.router)
api_router.include_router(conversion.router)
api_router.include_router(mass_edit.router)
api_router.include_router(accounts.router)
api_router.include_router(accounts.desktop_router)
api_router.include_router(abstracts.router)
api_router.include_router(main_menu.router)
api_router.include_router(parameters.router)
api_router.include_router(grouper_routines.router)
api_router.include_router(system_status.router)
api_router.include_router(test_patients.router)
api_router.include_router(cc_exclusion.router)
api_router.include_router(gems.router)
api_router.include_router(report_prompts.router)
api_router.include_router(registration.router)
api_router.include_router(record_locator.router)
api_router.include_router(selection_files.router)
api_router.include_router(submission_desktop.router)
api_router.include_router(abstracting_statistics.router)
