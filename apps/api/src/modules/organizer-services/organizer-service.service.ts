
import OrganizerService from './organizer-service.model.js';
import Organizer from '../organizers/organizer.model.js';
import type { CreateOrganizerServiceInput } from './organizer-service.validation.js';
import type { z } from 'zod';
import { updateOrganizerServiceSchema } from './organizer-service.validation.js';

type UpdateOrganizerServiceInput = z.infer<
  typeof updateOrganizerServiceSchema
>;

// Create a service
export const createService = async (
  organizerId: string,
  input: CreateOrganizerServiceInput,
) => {
  return OrganizerService.create({
    organizerId,
    ...input,
  });
};

// Organizer: Get my services
export const getMyServices = async (organizerId: string) => {
  return OrganizerService.find({ organizerId }).sort({
    createdAt: -1,
  });
};

// Customer: Browse all active services
export const getPublicServices = async () => {
  const services = await OrganizerService.find({
    isActive: true,
  })
    .sort({ createdAt: -1 })
    .lean();

  const organizerIds = [
    ...new Set(
      services.map((service) => service.organizerId.toString()),
    ),
  ];

  const organizers = await Organizer.find({
    userId: { $in: organizerIds },
  }).lean();

  const organizerMap = new Map(
    organizers.map((organizer) => [
      organizer.userId.toString(),
      organizer,
    ]),
  );

  return services.map((service) => ({
    ...service,
    organizer:
      organizerMap.get(service.organizerId.toString()) || null,
  }));
};

// Organizer: Get one of my services
export const getMyServiceById = async (
  organizerId: string,
  serviceId: string,
) => {
  const service = await OrganizerService.findOne({
    _id: serviceId,
    organizerId,
  });

  if (!service) {
    throw new Error('Service not found');
  }

  return service;
};

// Organizer: Update a service
export const updateService = async (
  organizerId: string,
  serviceId: string,
  input: UpdateOrganizerServiceInput,
) => {
  const service = await OrganizerService.findOneAndUpdate(
    {
      _id: serviceId,
      organizerId,
    },
    {
      $set: input,
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!service) {
    throw new Error('Service not found');
  }

  return service;
};

// Organizer: Delete a service
export const deleteService = async (
  organizerId: string,
  serviceId: string,
) => {
  const service = await OrganizerService.findOneAndDelete({
    _id: serviceId,
    organizerId,
  });

  if (!service) {
    throw new Error('Service not found');
  }

  return service;
};
