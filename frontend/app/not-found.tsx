import type { Metadata } from "next";
import Link from "next/link";
import styles from "./not-found.module.css";

export const metadata: Metadata = { title: "Screen Not Found" };

export default function NotFound() {
  return (
    <main className={styles.page}>
      <div className={styles.box} role="alert">
        <h1 className={styles.title}>Screen Not Found</h1>
        <p className={styles.text}>The requested screen is not available.</p>
        <Link href="/test" className={styles.link}>
          Return To Main Menu
        </Link>
      </div>
    </main>
  );
}
