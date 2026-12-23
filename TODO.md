# Tunglish Analysis Plan

**Information Gathered:** No Tamil/Tunglish detection. detector.js English-only.

**Files:** detector.js

**Plan:**
1. Add TUNGISH_WORDS: Tamil slang (koodhi, poochu, punda, thevadiya, loose, madhiri)
2. TUNGISH_PATTERNS: "nee loose da", "aval koodhi madhiri"
3. Tamil Unicode patterns
4. Update analyzeText() score +2 for Tunglish

**Followup:** npm run dev → test "nee loose da loose" in ChatTab

Approve?

