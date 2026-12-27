import { UserRole } from "@prisma/client";

const blacklistedExtensions = [".exe", ".jar", ".php"];

const founders = [
    "opeepo",
    "ghiletofar",
    "diangez",
    "calamita",
    "vesse__",
    "hellsysy",
    "mellopoppin",
    "srluul",
    "crayzzer__",
    "lobisco25",
    "guilhermerufino_",
    "feridinha"
];

const admins = ["feridinha"];

const bughunters = ["ghiletofar", "diangez", "lobisco25", "feridinha", "ojack18"];

const suggesters = ["ghiletofar", "diangez", "lobisco25", "opeepo", "feridinha", "nevilsz"];

const fileLimitPerRole: Record<UserRole, number> = {
    [UserRole.ADMIN]: 100 * 1024 * 1024,
    [UserRole.USER]: 100 * 1024 * 1024,
    [UserRole.ANONYMOUS]: 15 * 1024 * 1024,
};

const constants = {
    blacklistedExtensions,
    users: {
        bughunters,
        suggesters,
        admins,
        founders,
    },
    upload: {
        fileLimitPerRole
    }
};


export default constants;
