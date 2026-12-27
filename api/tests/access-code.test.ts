import { afterEach, describe, expect, test } from "bun:test";
import env, { envSchema } from "@/config/env";
import { DEMO_USER_ID } from "@/services/accessCode";
import database from "@/services/database";
import { deleteTestUser } from "./helpers";
import { baseURL } from "./setup";

const CODE = "k7m2p9q4r8t3v6w5x2y9z4a7b3c8d6e5";
const initialCode = env.APP_ACCESS_CODE;

const enter = (body: unknown) =>
    fetch(`${baseURL}/login/app/code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });

afterEach(async () => {
    env.APP_ACCESS_CODE = initialCode;
    const demoUser = await database.user.findUnique({ where: { id: DEMO_USER_ID } });
    if (demoUser) await deleteTestUser(DEMO_USER_ID);
});

describe("POST /login/app/code", () => {
    test("código certo entra na conta de demonstração, sempre a mesma", async () => {
        env.APP_ACCESS_CODE = CODE;
        const responses = [await enter({ code: CODE }), await enter({ code: ` ${CODE}\n` })];

        for (const response of responses) {
            expect(response.status).toBe(200);
            const { data } = (await response.json()) as { data: { token: string } };
            const validate = await fetch(`${baseURL}/login/validate`, {
                headers: { Authorization: `Bearer ${data.token}` },
            });
            const session = (await validate.json()) as { data: { id: string; role: string } };
            expect(session.data).toMatchObject({ id: DEMO_USER_ID, role: "USER" });
        }
    });

    test("código errado responde 401", async () => {
        env.APP_ACCESS_CODE = CODE;
        const response = await enter({ code: CODE.toUpperCase() });
        expect(response.status).toBe(401);
        expect(((await response.json()) as { code: string }).code).toBe("access_code_invalid");
    });

    test("sem código configurado, nada entra responde 401", async () => {
        env.APP_ACCESS_CODE = undefined;
        expect((await enter({ code: CODE })).status).toBe(401);
        expect(await database.user.findUnique({ where: { id: DEMO_USER_ID } })).toBeNull();
    });

    test("corpo sem código responde 422", async () => {
        expect((await enter({})).status).toBe(422);
        expect((await enter({ code: "  " })).status).toBe(422);
    });
});

describe("APP_ACCESS_CODE", () => {
    const accessCode = envSchema.shape.APP_ACCESS_CODE;

    test("é opcional", () => {
        expect(accessCode.parse(undefined)).toBeUndefined();
        expect(accessCode.parse("")).toBeUndefined();
    });

    test("aceita só 32 ou mais letras e números", () => {
        expect(accessCode.parse(CODE)).toBe(CODE);
        expect(accessCode.safeParse(CODE.slice(1)).success).toBe(false);
        expect(accessCode.safeParse(`${CODE}-`).success).toBe(false);
    });
});
