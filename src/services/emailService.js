export const emailService = {
    generateNudgeLink: (developerEmail) => {
        if (!developerEmail) return null;

        const subject = encodeURIComponent("PCI Scan Update Required");
        const body = encodeURIComponent(
            "Hi — the PCI scan failed again.\n" +
            "Please confirm the fix so I can re-run today."
        );

        return `mailto:${developerEmail}?subject=${subject}&body=${body}`;
    }
};
