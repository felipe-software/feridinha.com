import { UserRole } from "@prisma/client";

const blacklistedExtensions = [".exe", ".jar", ".php"];

const metadataExtensions = [
    ".3g2",
    ".3gp",
    ".3gpp",
    ".ai",
    ".ait",
    ".apng",
    ".avif",
    ".dng",
    ".dvb",
    ".eps",
    ".f4v",
    ".gif",
    ".heic",
    ".heif",
    ".jfif",
    ".jng",
    ".jp2",
    ".jpe",
    ".jpeg",
    ".jpf",
    ".jpg",
    ".jph",
    ".jpm",
    ".jpx",
    ".jxl",
    ".jxr",
    ".lrf",
    ".m4a",
    ".m4b",
    ".m4p",
    ".m4v",
    ".mng",
    ".mov",
    ".mp4",
    ".pbm",
    ".pdf",
    ".pgm",
    ".png",
    ".ppm",
    ".ps",
    ".psb",
    ".psd",
    ".qt",
    ".tif",
    ".tiff",
    ".wdp",
    ".webp",
];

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
    metadataExtensions,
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
