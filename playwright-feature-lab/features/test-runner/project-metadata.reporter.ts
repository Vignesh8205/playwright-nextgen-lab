import type { FullConfig, Reporter } from '@playwright/test/reporter';

export default class ProjectMetadataReporter implements Reporter {
  onBegin(config: FullConfig): void {
    const summary = config.filteredProjects.map((project) => ({
      name: project.name,
      workers: project.workers,
      webServerCount: project.webServer?.length ?? 0,
    }));
    console.log('[ProjectMetadata]', JSON.stringify(summary));
  }
}
