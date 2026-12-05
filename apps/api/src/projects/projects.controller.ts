import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseBoolPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import {
  ApiTrustedCurrentUser,
  TrustedCurrentUserId,
} from "../auth/trusted-current-user.decorator.js";
import type { CreateProjectInput, UpdateProjectInput } from "./projects.contracts.js";
import {
  CreateProjectDto,
  ParseCreateProjectBodyPipe,
  ParseUpdateProjectBodyPipe,
  ProjectDetailDto,
  ProjectSummaryDto,
  UpdateProjectDto,
} from "./projects.dto.js";
// biome-ignore lint/style/useImportType: Nest constructor injection needs the service value at runtime.
import { ProjectsService } from "./projects.service.js";

const uuidV4Pipe = new ParseUUIDPipe({ version: "4" });

@ApiTags("projects")
@ApiTrustedCurrentUser()
@Controller("workspaces/:workspaceId/projects")
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  @ApiOperation({ summary: "List active projects in a visible workspace" })
  @ApiParam({ format: "uuid", name: "workspaceId" })
  @ApiQuery({
    name: "includeLeft",
    type: Boolean,
    required: false,
    description: "Also return projects the current user left.",
  })
  @ApiOkResponse({ isArray: true, type: ProjectSummaryDto })
  @ApiNotFoundResponse({ description: "Workspace is missing or not visible to the current user." })
  listActiveProjects(
    @Param("workspaceId", uuidV4Pipe) workspaceId: string,
    @TrustedCurrentUserId() userId: string,
    @Query("includeLeft", new DefaultValuePipe(false), ParseBoolPipe) includeLeft = false,
  ): Promise<ProjectSummaryDto[]> {
    return this.projectsService.listActiveProjects(workspaceId, userId, includeLeft);
  }

  @Post()
  @ApiOperation({ summary: "Create a project in a visible workspace" })
  @ApiParam({ format: "uuid", name: "workspaceId" })
  @ApiBody({ type: CreateProjectDto })
  @ApiCreatedResponse({ type: ProjectDetailDto })
  @ApiBadRequestResponse({ description: "Project payload is invalid." })
  @ApiForbiddenResponse({ description: "Current user cannot create projects in this workspace." })
  @ApiNotFoundResponse({ description: "Workspace is missing or not visible to the current user." })
  createProject(
    @Param("workspaceId", uuidV4Pipe) workspaceId: string,
    @TrustedCurrentUserId() userId: string,
    @Body(new ParseCreateProjectBodyPipe()) input: CreateProjectInput,
  ): Promise<ProjectDetailDto> {
    return this.projectsService.createProject(workspaceId, userId, input);
  }

  @Delete(":projectId")
  @ApiOperation({ summary: "Archive one active project in a visible workspace" })
  @ApiParam({ format: "uuid", name: "workspaceId" })
  @ApiParam({ format: "uuid", name: "projectId" })
  @ApiOkResponse({ type: ProjectDetailDto })
  @ApiForbiddenResponse({ description: "Current user cannot archive projects in this workspace." })
  @ApiNotFoundResponse({
    description: "Workspace or active project is missing or not visible to the current user.",
  })
  archiveProject(
    @Param("workspaceId", uuidV4Pipe) workspaceId: string,
    @Param("projectId", uuidV4Pipe) projectId: string,
    @TrustedCurrentUserId() userId: string,
  ): Promise<ProjectDetailDto> {
    return this.projectsService.archiveProject(workspaceId, projectId, userId);
  }

  @Delete(":projectId/participation")
  @ApiOperation({ summary: "Remove this shared project from my project list" })
  @ApiParam({ format: "uuid", name: "workspaceId" })
  @ApiParam({ format: "uuid", name: "projectId" })
  @ApiOkResponse({ type: ProjectDetailDto })
  @ApiNotFoundResponse({ description: "Workspace or project is missing or not visible." })
  @ApiForbiddenResponse({ description: "The project owner cannot leave their own project." })
  leaveProject(
    @Param("workspaceId", uuidV4Pipe) workspaceId: string,
    @Param("projectId", uuidV4Pipe) projectId: string,
    @TrustedCurrentUserId() userId: string,
  ): Promise<ProjectDetailDto> {
    return this.projectsService.setParticipation(workspaceId, projectId, userId, false);
  }

  @Put(":projectId/participation")
  @ApiOperation({ summary: "Restore this shared project to my project list" })
  @ApiParam({ format: "uuid", name: "workspaceId" })
  @ApiParam({ format: "uuid", name: "projectId" })
  @ApiOkResponse({ type: ProjectDetailDto })
  @ApiNotFoundResponse({ description: "Workspace or project is missing or not visible." })
  joinProject(
    @Param("workspaceId", uuidV4Pipe) workspaceId: string,
    @Param("projectId", uuidV4Pipe) projectId: string,
    @TrustedCurrentUserId() userId: string,
  ): Promise<ProjectDetailDto> {
    return this.projectsService.setParticipation(workspaceId, projectId, userId, true);
  }

  @Delete(":projectId/permanent")
  @ApiOperation({ summary: "Permanently delete a project and all related operational data" })
  @ApiParam({ format: "uuid", name: "workspaceId" })
  @ApiParam({ format: "uuid", name: "projectId" })
  @ApiOkResponse({ type: ProjectDetailDto })
  @ApiForbiddenResponse({ description: "Only the project owner can delete this project." })
  @ApiNotFoundResponse({ description: "Workspace or project was not found." })
  deleteProject(
    @Param("workspaceId", uuidV4Pipe) workspaceId: string,
    @Param("projectId", uuidV4Pipe) projectId: string,
    @TrustedCurrentUserId() userId: string,
  ): Promise<ProjectDetailDto> {
    return this.projectsService.deleteProject(workspaceId, projectId, userId);
  }

  @Patch(":projectId")
  @ApiOperation({ summary: "Update one active project in a visible workspace" })
  @ApiParam({ format: "uuid", name: "workspaceId" })
  @ApiParam({ format: "uuid", name: "projectId" })
  @ApiBody({ type: UpdateProjectDto })
  @ApiOkResponse({ type: ProjectDetailDto })
  @ApiBadRequestResponse({ description: "Project payload is invalid." })
  @ApiForbiddenResponse({ description: "Current user cannot update projects in this workspace." })
  @ApiNotFoundResponse({
    description: "Workspace or active project is missing or not visible to the current user.",
  })
  updateProject(
    @Param("workspaceId", uuidV4Pipe) workspaceId: string,
    @Param("projectId", uuidV4Pipe) projectId: string,
    @TrustedCurrentUserId() userId: string,
    @Body(new ParseUpdateProjectBodyPipe()) input: UpdateProjectInput,
  ): Promise<ProjectDetailDto> {
    return this.projectsService.updateProject(workspaceId, projectId, userId, input);
  }

  @Get(":projectId")
  @ApiOperation({ summary: "Get one project in a visible workspace" })
  @ApiParam({ format: "uuid", name: "workspaceId" })
  @ApiParam({ format: "uuid", name: "projectId" })
  @ApiOkResponse({ type: ProjectDetailDto })
  @ApiNotFoundResponse({
    description: "Workspace or project is missing or not visible to the current user.",
  })
  getProject(
    @Param("workspaceId", uuidV4Pipe) workspaceId: string,
    @Param("projectId", uuidV4Pipe) projectId: string,
    @TrustedCurrentUserId() userId: string,
  ): Promise<ProjectDetailDto> {
    return this.projectsService.getProject(workspaceId, projectId, userId);
  }
}
