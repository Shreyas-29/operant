import graphene
from graphene_django import DjangoObjectType
from .models import Organization, Project, Task, Comment
from django.contrib.auth.models import User

class OrganizationType(DjangoObjectType):
    class Meta:
        model = Organization
        fields = ['id', 'name', 'slug', 'email', 'created_at', 'projects']
        
    def resolve_projects(self, info):
        return self.projects.all()

class ProjectType(DjangoObjectType):
    task_count = graphene.Int()
    completed_task_count = graphene.Int()
    completion_rate = graphene.Float()

    class Meta:
        model = Project
        fields = [
            'id', 'name', 'description', 'status', 
            'due_date', 'created_at', 'tasks',
            'task_count', 'completed_task_count', 'completion_rate'
        ]

    def resolve_task_count(self, info):
        return self.task_count

    def resolve_completed_task_count(self, info):
        return self.completed_task_count

    def resolve_completion_rate(self, info):
        return self.completion_rate

class TaskType(DjangoObjectType):
    class Meta:
        model = Task
        fields = [
            'id', 'title', 'description', 'status',
            'assignee_email', 'due_date', 'created_at', 'comments'
        ]

class CommentType(DjangoObjectType):
    class Meta:
        model = Comment
        fields = ['id', 'content', 'author_email', 'created_at']

class Query(graphene.ObjectType):
    my_organizations = graphene.List(OrganizationType)
    organization = graphene.Field(OrganizationType, slug=graphene.String(required=True))
    projects = graphene.List(ProjectType, org_slug=graphene.String(required=True))
    project = graphene.Field(ProjectType, id=graphene.ID(required=True))
    task = graphene.Field(TaskType, id=graphene.ID(required=True))

    def resolve_my_organizations(self, info):
        if not info.context.user.is_authenticated:
            return []
        return info.context.user.organizations.all()

    def resolve_organization(self, info, slug):
        if not info.context.user.is_authenticated:
            raise Exception("Authentication Required")
        try:
            org = Organization.objects.get(slug=slug)
            if info.context.user not in org.members.all():
                raise Exception("Access Denied: Not a member")
            return org
        except Organization.DoesNotExist:
            raise Exception("Organization not found")

    def resolve_projects(self, info, org_slug):
        if not info.context.user.is_authenticated:
            raise Exception("Authentication Required")
        try:
            org = Organization.objects.get(slug=org_slug)
            if info.context.user not in org.members.all():
                raise Exception("Access Denied")
            return Project.objects.filter(organization=org)
        except Organization.DoesNotExist:
            raise Exception("")

    def resolve_project(self, info, id):
        if not info.context.user.is_authenticated:
            raise Exception("Authentication Required")
        try:
            project = Project.objects.get(pk=id)
            if info.context.user not in project.organization.members.all():
                raise Exception("Access Denied")
            return project
        except Project.DoesNotExist:
            raise Exception("Project not found")

    def resolve_task(self, info, id):
        if not info.context.user.is_authenticated:
            raise Exception("Authentication Required")
        try:
            task = Task.objects.get(pk=id)
            if info.context.user not in task.project.organization.members.all():
                raise Exception("Access Denied")
            return task
        except Task.DoesNotExist:
            raise Exception("Task not found")

class CreateOrganization(graphene.Mutation):
    class Arguments:
        name = graphene.String(required=True)
        slug = graphene.String(required=True) 

    organization = graphene.Field(OrganizationType)

    def mutate(self, info, name, slug):
        user = info.context.user
        if not user.is_authenticated:
            raise Exception("Authentication Required")
            
        if Organization.objects.filter(slug=slug).exists():
            raise Exception("An organization with this slug already exists.")
            
        org = Organization.objects.create(
            name=name,
            slug=slug,
            email=getattr(user, 'email', '') or ''
        )
        org.members.add(user)
        return CreateOrganization(organization=org)

class CreateProject(graphene.Mutation):
    class Arguments:
        org_slug = graphene.String(required=True)
        name = graphene.String(required=True)
        description = graphene.String()

    project = graphene.Field(ProjectType)

    def mutate(self, info, org_slug, name, description=""):
        user = info.context.user
        if not user.is_authenticated:
             raise Exception("Authentication Required")
             
        org = Organization.objects.get(slug=org_slug)
        if user not in org.members.all():
            raise Exception("Access Denied")
            
        project = Project.objects.create(
            organization=org,
            name=name,
            description=description
        )
        return CreateProject(project=project)

class DeleteProject(graphene.Mutation):
    class Arguments:
        id = graphene.ID(required=True)
        
    success = graphene.Boolean()

    def mutate(self, info, id):
        user = info.context.user
        try:
            project = Project.objects.get(pk=id)
            if user not in project.organization.members.all():
                raise Exception("Access Denied")
            project.delete()
            return DeleteProject(success=True)
        except Project.DoesNotExist:
            raise Exception("Project not found")

class UpdateProject(graphene.Mutation):
    class Arguments:
        id = graphene.ID(required=True)
        name = graphene.String()
        description = graphene.String()
        status = graphene.String()
        due_date = graphene.Date()

    project = graphene.Field(ProjectType)

    def mutate(self, info, id, name=None, description=None, status=None, due_date=None):
        user = info.context.user
        project = Project.objects.get(pk=id)
        if user not in project.organization.members.all():
            raise Exception("Access Denied")
            
        if name:
            project.name = name
        if description is not None:
            project.description = description
        if status:
            project.status = status
        if due_date:
            project.due_date = due_date
            
        project.save()
        return UpdateProject(project=project)

class CreateTask(graphene.Mutation):
    class Arguments:
        project_id = graphene.ID(required=True)
        title = graphene.String(required=True)
        status = graphene.String()

    task = graphene.Field(TaskType)

    def mutate(self, info, project_id, title, status="TODO"):
        user = info.context.user
        if not user.is_authenticated:
             raise Exception("Authentication Required")

        project = Project.objects.get(pk=project_id)
        if user not in project.organization.members.all():
            raise Exception("Access Denied")

        print(f"DEBUG: Creating task for user {user.username} with email: '{user.email}'")
        task = Task.objects.create(
            project=project,
            title=title,
            status=status,
            assignee_email=user.email or ''
        )
        return CreateTask(task=task)
        
class UpdateTask(graphene.Mutation):
    class Arguments:
        id = graphene.ID(required=True)
        status = graphene.String()
        title = graphene.String()
        description = graphene.String()
        due_date = graphene.DateTime()
        assignee_email = graphene.String()

    task = graphene.Field(TaskType)

    def mutate(self, info, id, status=None, title=None, description=None, due_date=None, assignee_email=None):
        user = info.context.user
        task = Task.objects.get(pk=id)
        if user not in task.project.organization.members.all():
            raise Exception("Access Denied")
            
        if status:
            task.status = status
        if title:
            task.title = title
        if description is not None:
            task.description = description
        if due_date:
            task.due_date = due_date
        if assignee_email:
            task.assignee_email = assignee_email
            
        task.save()
        return UpdateTask(task=task)

class DeleteTask(graphene.Mutation):
    class Arguments:
        id = graphene.ID(required=True)
        
    success = graphene.Boolean()

    def mutate(self, info, id):
        user = info.context.user
        try:
            task = Task.objects.get(pk=id)
            if user not in task.project.organization.members.all():
                raise Exception("Access Denied")
            task.delete()
            return DeleteTask(success=True)
        except Task.DoesNotExist:
            raise Exception("Task not found")

class CreateComment(graphene.Mutation):
    class Arguments:
        task_id = graphene.ID(required=True)
        content = graphene.String(required=True)
        
    comment = graphene.Field(CommentType)
    
    def mutate(self, info, task_id, content):
        user = info.context.user
        if not user.is_authenticated:
            raise Exception("Authentication Required")
        
        task = Task.objects.get(pk=task_id)
        if user not in task.project.organization.members.all():
            raise Exception("Access Denied")
            
        print(f"DEBUG: Creating comment for user {user.username} with email: '{user.email}'")
        comment = Comment.objects.create(
            task=task,
            content=content,
            author_email=user.email or ''
        )
        return CreateComment(comment=comment)

class DeleteComment(graphene.Mutation):
    class Arguments:
        id = graphene.ID(required=True)
        
    success = graphene.Boolean()
    
    def mutate(self, info, id):
        user = info.context.user
        comment = Comment.objects.get(pk=id)
        if user not in comment.task.project.organization.members.all():
            raise Exception("Access Denied")
    
        if user.email != comment.author_email:
            raise Exception("Access Denied")
            
        comment.delete()
        return DeleteComment(success=True)

class Mutation(graphene.ObjectType):
    create_organization = CreateOrganization.Field()
    create_project = CreateProject.Field()
    update_project = UpdateProject.Field()
    delete_project = DeleteProject.Field()
    create_task = CreateTask.Field()
    update_task = UpdateTask.Field()
    delete_task = DeleteTask.Field()
    create_comment = CreateComment.Field()
    delete_comment = DeleteComment.Field()

