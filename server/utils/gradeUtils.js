const ordinalToNumber = (value = '') => {
    const trimmed = String(value || '').trim();
    if (!trimmed) return '';
    const cleaned = trimmed
        .replace(/^(grade|class|std|standard)\s*/i, '')
        .replace(/(st|nd|rd|th)(\s*(grade|class|std|standard))?$/i, '')
        .replace(/\s*(grade|class|std|standard)$/i, '')
        .replace(/\s+/g, ' ')
        .trim();
    return cleaned;
};

/**
 * Returns a canonical grade key (e.g. "10", "9", "LKG") from any variant:
 * "10", "10th", "Grade 10", "Grade Grade 10", "Class 10", "Std 10" -> "10".
 */
const canonicalGradeKey = (value = '') => {
    let cur = String(value || '').trim();
    let prev = '';
    // Repeatedly strip prefixes so even "Grade Grade 10" becomes "10"
    while (cur !== prev) {
        prev = cur;
        cur = ordinalToNumber(cur);
    }
    return cur;
};

/**
 * Formats a grade value into a clean, single display label (e.g. "Grade 10").
 */
const formatGradeLabel = (value = '') => {
    const key = canonicalGradeKey(value);
    if (!key) return 'Unassigned';
    if (/^\d+$/.test(key)) return `Grade ${key}`;
    return key;
};

const normalizeSection = (value = '') => String(value || '').trim().toUpperCase();

module.exports = {
    canonicalGradeKey,
    formatGradeLabel,
    normalizeSection
};
