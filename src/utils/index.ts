// /src/utils/index.ts

export function createPageUrl(pageName: string) {
    return '/' + pageName
        .toLowerCase()             // 'Polynomials' -> 'polynomials'
        .trim()                    // Remove accidental spaces at start/end
        .replace(/ /g, '-')        // 'daily challenge' -> 'daily-challenge'
        .replace(/[^\w-]/g, '');   // Remove symbols like '?' or '!'
}