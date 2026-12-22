# Outillage

## Git

Les worktrees se créent dans le projet, sous `.claude/worktrees/<nom>`, sauf si le projet indique
un autre emplacement. Un outil qui les place ailleurs par défaut (ex. `castor worktree:create`) se
configure ou se contourne, il ne décide pas de l'emplacement.

Pour un nouveau dépôt GitHub, configurer `origin` en SSH (`git@github.com:lyrixx/<repo>.git`), même
si un dépôt voisin est en HTTPS : en HTTPS, le push passe par le token `gh`, qui n'a pas le scope
`workflow`, et GitHub refuse tout fichier sous `.github/workflows/`.

## Fichiers : ne jamais utiliser `/tmp`

Ne jamais écrire dans `/tmp`, y compris dans le « scratchpad » de session proposé par
l'environnement (il est sous `/tmp`) : ça ne survit pas à un reboot. Valable pour tous les projets
et toutes les sessions.

- Tout fichier hors du code, intermédiaire ou produit pour moi (copies, requêtes, scripts jetables,
  exports, comptes rendus…), va dans le `.claude/tmp/` du projet courant, à la racine du dépôt.
  Jamais dans `~/.claude/tmp/` quand la session tourne dans un projet. Un skill qui écrit ailleurs
  par défaut (ex. `security-audit`) se configure, il ne décide pas de l'emplacement.
- `~/.claude/tmp/` seulement quand la session ne tourne dans aucun projet.
- Ces fichiers ne sont pas à commiter (sauf demande explicite) : `.claude/tmp` est dans l'exclude
  global de Git.

## Tâches et CLI

- Les tâches du projet (build, test, deploy, release, sync) vont dans castor.php sous forme de tâches Castor avec namespace, jamais dans des scripts bin/ ad hoc.
- Les tâches doivent marcher sur un clone vierge : vérifier que vendor/ et les sorties de build existent, et les construire s'ils manquent.
- Les CLI interactives (wrangler, gh, etc.) se lancent avec leurs options non interactives.

## Lancer une session Claude dans un autre dossier

« Lance un agent / une session Claude dans X » : une session en arrière-plan, que je reprends sur
mon téléphone par Remote Control.

```
cd ~/dev/github.com/<org>/<repo> && claude --bg --name <repo>
```

- Remote Control s'active tout seul (`remoteControlAtStartup: true` dans `settings.json`) : pas de
  `--remote-control`.
- Si le dossier demandé n'existe pas tel quel, prendre le plus proche et le dire.
- Vérifier que Remote Control est connecté. `claude logs <id>` ne montre que la fin de l'écran,
  souvent sans cet état : chercher plutôt des entrées `bridge-session` dans le transcript
  (`~/.claude/projects/*/<id>.jsonl`). Puis donner l'id (`claude attach <id>` pour l'ouvrir sur
  le laptop).
- Le démon arrête une session en arrière-plan 8 h après sa dernière réponse (mesuré sur deux
  sessions, le 2026-11-27) : sur le téléphone, elle ne répond plus. La réveiller depuis son
  dossier, sans option : `claude --bg --resume <sessionId>`. Avec `--name` ou une autre option,
  la commande démarre une copie sous un nouvel id.

## Remote Control : les questions n'arrivent pas sur le téléphone

Constaté en 2.1.332, le 2026-11-26 : ni les demandes de permission ni les questions ne s'affichent
sur le téléphone. La session attend dans le terminal du laptop et, de mon côté, elle a l'air
plantée.

- Poser les questions en texte, dans la réponse, plutôt que par `AskUserQuestion`.
- Une session « plantée » : `claude agents --json` la montre en `waiting`, avec `waitingFor:
  "permission prompt"`. Mes messages du téléphone s'empilent dans son transcript (entrées
  `queue-operation` en `enqueue`) sans être lus.
- La débloquer, avec mon accord : `kill <pid>`, puis, depuis son dossier,
  `claude --bg --name <repo> --resume <sessionId> "<message>"`. Le message reprend mot pour mot
  mes messages en attente. La commande qui attendait est abandonnée.
- Le transcript change de dossier quand la session entre dans un worktree : chercher
  `~/.claude/projects/*/<sessionId>.jsonl`.
