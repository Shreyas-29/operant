import { gql } from '@apollo/client';

export const CREATE_ORGANIZATION = gql`
  mutation CreateOrganization($name: String!, $slug: String!) {
    createOrganization(name: $name, slug: $slug) {
      organization {
        id
        slug
      }
    }
  }
`;

export const CREATE_PROJECT = gql`
  mutation CreateProject($orgSlug: String!, $name: String!, $description: String) {
    createProject(orgSlug: $orgSlug, name: $name, description: $description) {
      project {
        id
        name
        status
      }
    }
  }
`;

export const DELETE_PROJECT = gql`
  mutation DeleteProject($id: ID!) {
    deleteProject(id: $id) {
      success
    }
  }
`;

export const UPDATE_PROJECT = gql`
  mutation UpdateProject($id: ID!, $name: String, $description: String, $status: String, $dueDate: Date) {
    updateProject(id: $id, name: $name, description: $description, status: $status, dueDate: $dueDate) {
      project {
        id
        name
        description
        status
        dueDate
      }
    }
  }
`;


export const CREATE_TASK = gql`
  mutation CreateTask($projectId: ID!, $title: String!, $status: String) {
    createTask(projectId: $projectId, title: $title, status: $status) {
      task {
        id
        title
        description
        status
        assigneeEmail
      }
    }
  }
`;

export const UPDATE_TASK = gql`
  mutation UpdateTask($id: ID!, $status: String, $title: String, $description: String, $assigneeEmail: String, $dueDate: DateTime) {
    updateTask(id: $id, status: $status, title: $title, description: $description, assigneeEmail: $assigneeEmail, dueDate: $dueDate) {
      task {
        id
        title
        description
        status
        assigneeEmail
        dueDate
      }
    }
  }
`;

export const CREATE_COMMENT = gql`
  mutation CreateComment($taskId: ID!, $content: String!) {
    createComment(taskId: $taskId, content: $content) {
      comment {
        id
        content
        createdAt
        authorEmail
      }
    }
  }
`;

export const DELETE_TASK = gql`
  mutation DeleteTask($id: ID!) {
    deleteTask(id: $id) {
      success
    }
  }
`;

