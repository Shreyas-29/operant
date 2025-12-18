import { gql } from '@apollo/client';

export const GET_MY_ORGS = gql`
  query GetMyOrgs {
    myOrganizations {
      id
      name
      slug
    }
  }
`;

export const GET_ORG_DASHBOARD = gql`
  query GetOrgDashboard($slug: String!) {
    organization(slug: $slug) {
      id
      name
      slug
    }
    projects(orgSlug: $slug) {
      id
      name
      status
      taskCount
      completedTaskCount
      completionRate
      dueDate
    }
  }
`;

export const GET_PROJECTS = gql`
  query GetProjects($orgSlug: String!) {
    projects(orgSlug: $orgSlug) {
      id
      name
      description
      status
      taskCount
      completedTaskCount
      completionRate
      dueDate
      createdAt
    }
  }
`;


export const GET_PROJECT_DETAILS = gql`
  query GetProjectDetails($id: ID!) {
    project(id: $id) {
      id
      name
      description
      status
      dueDate
      tasks {
        id
        title
        status
        assigneeEmail
      }
    }
  }
`;

export const GET_TASKS = gql`
  query GetTasks($projectId: ID!) {
    project(id: $projectId) {
      id
      name
      tasks {
        id
        title
        description
        status
        assigneeEmail
      }
    }
  }
`;

export const GET_TASK_DETAILS = gql`
  query GetTaskDetails($id: ID!) {
    task(id: $id) {
      id
      title
      description
      status
      dueDate
      assigneeEmail
      comments {
        id
        content
        createdAt
        authorEmail
      }
    }
  }
`;

