# GradePulse

A private-by-default, account-optional A/L study companion inspired by [A-L-Grade-helper](https://github.com/Produlx/A-L-Grade-helper).

Choose Arts, Science, Technology or Commerce first. The stream prioritizes related subjects while keeping all electives available. Enter one to three unique subject names and integer marks from 0 to 100. Set a target per subject, download a PNG or save the attempt. The [Department of Examinations grading table](https://www.doenets.lk/documents/statistics/V1_English.pdf#page=11) gives A 75–100, B 65–74, C 50–64 and S 35–49. GradePulse displays W for 0–34 (F in the table). This is a practice tool. It does not guarantee admission.

Progress compares subjects in the latest attempt and plots the mean of saved attempt averages by local calendar month. Each attempt counts equally, even when subject counts differ. Personal best is the highest attempt average.

Use Study to choose an exam date or run a 25-minute session. Keep the tab open for the timer. Local attempts stay in IndexedDB and are separate from account history. Signing in saves new attempts to Supabase. Clearing site data removes local history and preferences.

## Development

Use Node 24 and npm. Run `npm ci`, then `npm run dev`. Run `npm test` for grading tests and `npm run build` for type checks and production assets. With Microsoft Edge installed, run `node smoke.mjs` after building for a mobile browser check.

## Install and offline use

Serve dist at the root of an HTTPS origin or use `npm run preview` on localhost. Open once online and allow the service worker to finish caching. Use Install app or Add to Home Screen in a supporting browser. Development mode does not register a service worker.

English, Sinhala and Tamil labels live in labels.ts. Native-speaker review is welcome.

## Production

Vercel tracks main and runs `npm test && npm run build` before publishing dist to [GradePulse](https://gradepulse-three.vercel.app/).

## Subject suggestions

Type part of a name in English, Sinhala or Tamil, an abbreviation such as ICT or SFT, or a two-digit code. Tap a match or use the arrow keys and Enter. Escape keeps your own text. Suggestions are stored offline and omit subjects selected in other rows.

The 64 entries follow the [Department of Examinations 2026 amended timetable](https://www.doenets.lk/images/resources/NEWS/AL_Time_Table%20_2026_Ameded_1785138793924.pdf), including separate History papers, General English and the Common General Test. Sinhala and Tamil labels are app translations. The calculator treats every entry as a practice score.


## Stream updates and subject guidance

On each page load, /api/streams checks the [Department statistics index](https://www.doenets.lk/statistics). The Vercel function reuses a parsed report while its URL and revision are unchanged. A readable annual A/L performance table is required. Newly identified streams appear in English and are cached locally. The broader Science and Technology shortcuts remain available. Run on Vercel for the live API. Static previews use the offline fallback.

Subject warnings compare known names against curated suggestion groups. They do not determine exam or university eligibility. Technology elective guidance uses the [UGC 2025/26 handbook, sections 2.2.5 and 2.2.6](https://www.ugc.ac.lk/downloads/admissions/Handbook_2025_26/student_handbook_english.pdf#page=84). New stream names have no subject restrictions until subject mappings are added.

## University comparisons

Enter three subjects and marks, choose the admission district and review the suggested programme or select another. The historical gap is measured in Z-score points. GradePulse estimates a Z-score for supported subjects unless an official score is entered. Admission is not guaranteed. No marks or district are sent to a prediction service.

Source: [UGC minimum Z-scores 2025/26](https://www.ugc.ac.lk/downloads/admissions/cutoff_2026/COP_2025_2026-ENGLISH_Final.pdf). Numeric cells extracted from the PDF, with NQC stored as null. Programme labels, campuses and practical/aptitude flags adapted from [Hirantha Sandaruwan](https://github.com/HiranthaSandaruwan/sri-lanka-university-cutoff-marks) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), reshaped for local comparisons. The snapshot covers 25 districts and 260 entries. Update cutoffs.json for future intakes. Commons thumbnails are displayed cropped with author and license links on each photo. Illustrations stand in for missing or offline photos.


## Estimated Z-scores and study targets

[Department of Examinations 2025 Table 14](https://www.doenets.lk/images/resources/STAT/2025ALPOCFinal%20%20EDIT_1775557559480.pdf#page=25) provides subject counts by grade. grades2025.json stores counts in W, S, C, B, A order. Each band is modeled as a discrete uniform distribution of whole marks. GradePulse estimates each subject mean and population standard deviation, then averages the three standardized marks. Only distinct main subjects with at least 100 candidates are modeled. This sample floor is a product choice. Grade counts cannot recover the actual distribution, particularly in the tails. Estimates have not been calibrated against individual official results.

Each card gives one balanced whole-mark scenario using the previous cutoff. First bring all subjects to 35, then share increases across subjects up to 100, prioritizing the largest modeled gain when tied. An official Z-score replaces the starting estimate, but the estimated gains still use historical data. Programme-specific grade requirements, attempts and future changes are not modeled.


## Account setup

The client uses a public Supabase publishable key and PKCE. Apply schema.sql once in a new project. Enable Google in the Supabase provider dashboard using an OAuth web client with the exact callback shown there. Keep the client secret exclusively in Supabase. Set the production site URL in Authentication. The app checks provider availability before showing Google. Local fallback results are never automatically uploaded. Run node auth-test.mjs after building to exercise the mocked OAuth callback and persistence flow.
