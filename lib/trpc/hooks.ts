export { useTRPC, useTRPCClient } from "./Provider";

// Example usage in a component:
//
// import { useTRPC } from "@/lib/trpc/hooks";
// import { useMutation, useQuery } from "@tanstack/react-query";
//
// export function MyComponent() {
//   const trpc = useTRPC();
//
//  const projectsQuery = useQuery(
//    trpc.project.getAll.queryOptions()
//  );
//
//  const createProject = useMutation(
//    trpc.project.create.mutationOptions()
//  );
//
//  return (
//    <div>
//      <button
//        onClick={() =>
//          createProject.mutate({
//            name: "New Project",
//            description: "Project description",
//          })
//        }
//      >
//        Create Project
//      </button>
//      <pre>{JSON.stringify(projectsQuery.data, null, 2)}</pre>
//    </div>
//  );
// }

