-- Migration additive : élargit les URL sans supprimer ni tronquer de données.
ALTER TABLE `Project`
  MODIFY `demoUrl` TEXT NULL,
  MODIFY `codeUrl` TEXT NULL;

ALTER TABLE `ProjectImage`
  MODIFY `url` TEXT NOT NULL;
