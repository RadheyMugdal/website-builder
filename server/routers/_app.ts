import { router } from '../trpc';
import { projectRouter } from './project';

// Main app router - add your routers here
export const appRouter = router({
  project: projectRouter,
});

// Export type definition of API
export type AppRouter = typeof appRouter;

