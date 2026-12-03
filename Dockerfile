# syntax=docker/dockerfile:1
# Build the central image in nextdesign first, or supply an immutable published digest.
ARG NEXTDESIGN_IMAGE=hcc/nextdesign-ui:local
FROM ${NEXTDESIGN_IMAGE}
LABEL org.opencontainers.image.source="https://github.com/human-centered-computing/nextlife" \
      org.nextlife.frontend.source="human-centered-computing/nextdesign"
