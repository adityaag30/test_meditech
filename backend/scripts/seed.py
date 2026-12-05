"""Master database seeder - orchestrates all seeding operations.

Run with: uv run python scripts/seed.py
Options:
  --reset    Clear existing data before seeding
"""

import argparse
import sys
from pathlib import Path

# Add backend to Python path
BACKEND_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_DIR))

def clear_database(db):
    """Delete application rows (children first) so the seeders start from empty tables."""
    from app import models as m

    for model in (
        m.TestPatientDrgResult,
        m.TestPatientCode,
        m.TestPatient,
        m.GemMapping,
        m.CcExclusion,
        m.CcDiagnosis,
        m.GrouperLoadDictionary,
        m.GrouperLoad,
        m.ReportRun,
        m.GrouperWebVersion,
        m.AbsSystemJob,
        m.MenuLaunch,
        m.SessionContext,
        m.HimDepartment,
        m.CapacityRecalculation,
        m.ConversionRun,
        m.CoderCapacityOverride,
        m.RegistrationTypeHistory,
        m.AccountInsurance,
        m.RegistrationVisit,
        m.RegistrationWorklist,
        m.CodingTask,
        m.AbsInquiryTransaction,
        m.AbstractCode,
        m.AccountAbstract,
        m.Account,
        m.Patient,
        m.DictionaryReportRun,
        m.DictionaryEntryHistory,
        m.DictionaryEntryFacility,
        m.DictionaryEntryWord,
        m.DictionaryEntry,
        m.Dictionary,
        m.DictionaryQueueStatus,
        m.Facility,
        m.StaffUser,
    ):
        db.query(model).delete()
    db.commit()
    print("    Application tables cleared")


def seed_all(reset: bool = False):
    """Run all seeders in correct dependency order."""
    from app.db.session import SessionLocal
    
    db = SessionLocal()
    
    try:
        print("=" * 70)
        print("🌱 DATABASE SEEDING STARTED")
        print("=" * 70)
        
        if reset:
            clear_database(db)
            print()

        from scripts.seeds.seed_dictionaries import seed_dictionaries, seed_reference

        ctx = seed_reference(db)
        created = seed_dictionaries(db, ctx)
        print(f"    Dictionaries: {created} entries created")

        from scripts.seeds.seed_grouper_routines import seed_grouper_routines

        seed_grouper_routines(db, ctx)

        from scripts.seeds.seed_parameters import seed_parameters

        print(f"    ABS parameters and parameter lookups: {seed_parameters(db, ctx)} entries created")

        from scripts.seeds.seed_patients import seed_patients

        print(f"    Accounts: {seed_patients(db)} created")

        from scripts.seeds.seed_abstracts import seed_abstracts

        print(f"    Account abstracts: {seed_abstracts(db)} created")

        from scripts.seeds.seed_registration import seed_registration

        print(f"    Registration visit data and worklists: {seed_registration(db)} created")

        from scripts.seeds.seed_main_menu import seed_main_menu

        print(f"    Main Menu launches: {seed_main_menu(db)} created")

        from scripts.seeds.seed_conversion import seed_conversion
        from scripts.seeds.seed_mass_edit import seed_mass_edit
        from scripts.seeds.seed_routines_capacity import seed_routines_capacity

        print(f"    Conversion volumes: {seed_conversion(db)} created")
        print(f"    Mass edit lookup entries: {seed_mass_edit(db)} created")
        print(f"    Capacity recalculations: {seed_routines_capacity(db)} created")

        from scripts.seeds.seed_report_prompts import seed_report_prompts

        print(f"    MRM report runs: {seed_report_prompts(db)} created")

        from scripts.seeds.seed_record_locator import seed_record_locator

        print(f"    Record locator portions: {seed_record_locator(db)} created")

        from scripts.seeds.seed_submission import seed_submission

        print(f"    Statistical accounts: {seed_submission(db)} created")

        db.commit()
        print("\n✅ Seeding committed to database")
        
        # FINAL SUMMARY
        print("\n" + "=" * 70)
        print("🎉 DATABASE SEEDING COMPLETED SUCCESSFULLY!")
        print("=" * 70)
        print("=" * 70)
        
    except Exception as e:
        print(f"\n❌ ERROR during seeding: {e}")
        import traceback
        traceback.print_exc()
        db.rollback()
        raise
    finally:
        db.close()


def main():
    """Main entry point with argument parsing."""
    parser = argparse.ArgumentParser(
        description="Seed the database with sample data",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  uv run python scripts/seed.py              # Seed with sample data
  uv run python scripts/seed.py --reset      # Clear data first, then seed
        """
    )
    parser.add_argument(
        "--reset",
        action="store_true",
        help="Clear existing data before seeding"
    )
    
    args = parser.parse_args()

    # Standalone seeding still needs migrations; importing this module as a library does not.
    import app.main  # noqa: F401
    
    seed_all(reset=args.reset)


if __name__ == "__main__":
    main()

