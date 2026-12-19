# Build stage
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Restore dependencies first for better layer caching
COPY MaityPoltry.csproj ./
RUN dotnet restore MaityPoltry.csproj

# Copy source and publish
COPY . ./
RUN dotnet publish MaityPoltry.csproj -c Release -o /app/publish /p:UseAppHost=false

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app/publish .

ENV ASPNETCORE_ENVIRONMENT=Production
ENV PORT=10000
EXPOSE 10000

CMD ["sh", "-c", "exec dotnet MaityPoltry.dll --urls http://0.0.0.0:${PORT:-10000}"]
