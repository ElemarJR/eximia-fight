# Simulação em massa

200 partidas por par de robô e nível, com a primeira versão pública. Dados brutos em `simulacao.json`. Repetir: `node tools/simular.mjs 200 docs/dados/simulacao.json`.

| Robô | Nível | Vitórias | Round, mediana | Por tempo | Rounds com travamento | Maior sequência |
|---|---|---|---|---|---|---|
| novato | junior | 37% | 47 s | 4% | 99% | 300 |
| novato | pleno | 0% | 36 s | 3% | 99% | 300 |
| novato | senior | 0% | 35 s | 1% | 100% | 300 |
| equilibrado | junior | 87% | 45 s | 5% | 99% | 300 |
| equilibrado | pleno | 20% | 45 s | 6% | 100% | 300 |
| equilibrado | senior | 2% | 45 s | 6% | 100% | 300 |
| forte | junior | 100% | 34 s | 1% | 93% | 300 |
| forte | pleno | 84% | 46 s | 5% | 100% | 300 |
| forte | senior | 62% | 50 s | 11% | 99% | 300 |
| soLeve | junior | 100% | 25 s | 0% | 86% | 300 |
| soLeve | pleno | 21% | 26 s | 0% | 50% | 300 |
| soLeve | senior | 1% | 22 s | 0% | 60% | 300 |
| soMarcar | junior | 100% | 22 s | 0% | 85% | 260 |
| soMarcar | pleno | 0% | 22 s | 0% | 74% | 260 |
| soMarcar | senior | 0% | 29 s | 0% | 96% | 260 |
| soMergulho | junior | 100% | 29 s | 0% | 50% | 300 |
| soMergulho | pleno | 19% | 32 s | 0% | 100% | 300 |
| soMergulho | senior | 6% | 38 s | 0% | 86% | 300 |
| soDegrau | junior | 0% | 48 s | 7% | 99% | 300 |
| soDegrau | pleno | 0% | 34 s | 2% | 100% | 300 |
| soDegrau | senior | 0% | 33 s | 11% | 96% | 300 |
| soRampa | junior | 0% | 54 s | 21% | 98% | 300 |
| soRampa | pleno | 0% | 49 s | 17% | 100% | 300 |
| soRampa | senior | 0% | 62 s | 56% | 100% | 300 |
| soParede | junior | 10% | 50 s | 17% | 100% | 260 |
| soParede | pleno | 1% | 42 s | 9% | 100% | 260 |
| soParede | senior | 0% | 51 s | 26% | 100% | 260 |
| soDefesa | junior | 25% | 63 s | 64% | 100% | 150 |
| soDefesa | pleno | 19% | 63 s | 94% | 100% | 170 |
| soDefesa | senior | 14% | 63 s | 82% | 99% | 160 |
| soFuga | junior | 8% | 45 s | 3% | 100% | 260 |
| soFuga | pleno | 1% | 34 s | 0% | 96% | 300 |
| soFuga | senior | 0% | 25 s | 0% | 73% | 300 |
| soRolar | junior | 100% | 27 s | 0% | 38% | 300 |
| soRolar | pleno | 7% | 28 s | 0% | 54% | 300 |
| soRolar | senior | 0% | 24 s | 0% | 47% | 300 |
| soDoisRiscos | junior | 100% | 21 s | 0% | 97% | 300 |
| soDoisRiscos | pleno | 6% | 20 s | 0% | 49% | 300 |
| soDoisRiscos | senior | 6% | 24 s | 0% | 90% | 300 |
| soDoisRiscos3 | junior | 100% | 24 s | 0% | 99% | 300 |
| soDoisRiscos3 | pleno | 8% | 24 s | 0% | 65% | 300 |
| soDoisRiscos3 | senior | 12% | 24 s | 0% | 89% | 300 |
| soDoisRiscos6 | junior | 100% | 25 s | 0% | 98% | 260 |
| soDoisRiscos6 | pleno | 2% | 22 s | 0% | 63% | 300 |
| soDoisRiscos6 | senior | 4% | 24 s | 0% | 88% | 300 |
| soRiscarAr | junior | 100% | 37 s | 0% | 35% | 300 |
| soRiscarAr | pleno | 1% | 50 s | 12% | 78% | 300 |
| soRiscarAr | senior | 0% | 34 s | 0% | 89% | 300 |
| soMarcarLonge | junior | 74% | 33 s | 0% | 88% | 300 |
| soMarcarLonge | pleno | 1% | 33 s | 0% | 98% | 300 |
| soMarcarLonge | senior | 0% | 29 s | 0% | 84% | 300 |
| soMarcarParado | junior | 44% | 34 s | 0% | 92% | 300 |
| soMarcarParado | pleno | 2% | 32 s | 0% | 91% | 300 |
| soMarcarParado | senior | 0% | 30 s | 0% | 72% | 300 |
| soParedeEspera | junior | 53% | 60 s | 43% | 100% | 260 |
| soParedeEspera | pleno | 8% | 56 s | 35% | 100% | 260 |
| soParedeEspera | senior | 2% | 62 s | 73% | 100% | 260 |
