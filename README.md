# Japan & Korea reisapp v2.11

Statische web-app (geen build nodig) voor de reis van 25 maart – 6 mei 2027.

Cloudflare Pages-instellingen:
- Framework preset: None
- Build command: leeg (of `exit 0`)
- Build output directory: `/`

Vinkjes en aanpassingen worden in deze webversie per toestel bewaard (localStorage).

## Automatische tips
`tips.json` wordt tijdens de reis elke avond om ±21:00 Japanse tijd door een geplande Claude-taak bijgewerkt:
`{"updated": ISO-tijd, "note": tekst, "tips": {"2027-04-14": {"title": "...", "text": "...", "weather": "...", "o": "(optioneel) aangepaste ochtend", "m": "(optioneel) middag", "a": "(optioneel) avond"}}}`
Lege of ontbrekende o/m/a betekent: oorspronkelijk programma. Eigen aanpassingen in de app (Dag aanpassen) gaan voor.
