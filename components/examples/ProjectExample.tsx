'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useTRPC } from '@/lib/trpc/hooks';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

/**
 * Example component demonstrating tRPC + React Query usage
 *
 * This component shows:
 * - Querying data with TanStack React Query queryOptions
 * - Creating data with mutationOptions
 * - Manual cache invalidation via QueryClient
 * - Loading and error states
 */
export function ProjectExample() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const projectsQuery = useQuery(
    trpc.project.getAll.queryOptions()
  );

  const createProject = useMutation({
    ...trpc.project.create.mutationOptions(),
    onSuccess: async () => {
      await queryClient.invalidateQueries(
        trpc.project.getAll.queryKey()
      );
    },
  });

  const handleCreateProject = () => {
    createProject.mutate({
      name: `Project ${Date.now()}`,
      description: 'Created from example component',
    });
  };

  if (projectsQuery.isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Loading...</CardTitle>
        </CardHeader>
      </Card>
    );
  }

  if (projectsQuery.error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Error</CardTitle>
          <CardDescription>
            {projectsQuery.error instanceof Error
              ? projectsQuery.error.message
              : 'Something went wrong'}
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const projects = projectsQuery.data ?? [];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Projects</CardTitle>
          <CardDescription>
            Example of tRPC + React Query integration
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Button
              onClick={handleCreateProject}
              disabled={createProject.isPending}
            >
              {createProject.isPending
                ? 'Creating...'
                : 'Create New Project'}
            </Button>

            <div className="mt-4">
              {projects.length > 0 ? (
                <ul className="space-y-2">
                  {projects.map((project) => (
                    <li key={project.id} className="rounded border p-2">
                      <div className="font-semibold">
                        {project.name}
                      </div>
                      {project.description && (
                        <div className="text-sm text-muted-foreground">
                          {project.description}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground">
                  No projects yet. Create one!
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

