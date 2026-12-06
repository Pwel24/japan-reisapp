# Japan & Korea reisapp v2.15

Statische web-app (geen build nodig) voor de reis van 25 maart – 6 mei 2027.

Cloudflare: Worker met statische bestanden (zie wrangler.jsonc).
- `worker.js` verzorgt `/api/wensen` (gedeelde wensenlijst in Workers KV, binding `WENSEN`), de rest wordt als statisch bestand geserveerd.
- Geheime variabele `WENS_CODE` (in het Cloudflare-dashboard) = code om wensen toe te voegen of te verwijderen.
- `wens-status.json` wordt door Claude bijgewerkt met de planning per wens.

## Automatische tips
`tips.json` wordt tijdens de reis elke avond om ±21:00 Japanse tijd door een geplande Claude-taak bijgewerkt:
`{"updated": ISO-tijd, "note": tekst, "tips": {"2027-04-14": {"title": "...", "text": "...", "weather": "...", "o": "(optioneel) aangepaste ochtend", "m": "(optioneel) middag", "a": "(optioneel) avond"}}}`
Lege of ontbrekende o/m/a betekent: oorspronkelijk programma. Eigen aanpassingen in de app (Dag aanpassen) gaan voor.
