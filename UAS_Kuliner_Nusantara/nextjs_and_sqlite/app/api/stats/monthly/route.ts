import { getDb } from "@/backend-scripts/database";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        const db = await getDb();
        const rows = await db.all(`
            WITH RECURSIVE months(m) AS (
                SELECT 1
                UNION ALL
                SELECT m + 1 FROM months WHERE m < 12
            )
            SELECT
                (
                    SELECT COUNT(*)
                    FROM "User" u
                    WHERE CAST(strftime('%m', u.created_at) AS INTEGER) = m
                      AND strftime('%Y', u.created_at) = strftime('%Y', 'now')
                ) AS user,

                (
                    SELECT COUNT(*)
                    FROM "Restaurant" r
                    WHERE CAST(strftime('%m', r.created_at) AS INTEGER) = m
                      AND strftime('%Y', r.created_at) = strftime('%Y', 'now')
                ) AS restoran,

                (
                    SELECT COUNT(*)
                    FROM "Review" v
                    WHERE CAST(strftime('%m', v.CREATED_AT) AS INTEGER) = m
                      AND strftime('%Y', v.CREATED_AT) = strftime('%Y', 'now')
                ) AS review

            FROM months
            ORDER BY m

        `);

        return NextResponse.json({
            user: rows.map((r: any) => Number(r.user)),
            restoran: rows.map((r: any) => Number(r.restoran)),
            review: rows.map((r: any) => Number(r.review)),
        });
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}