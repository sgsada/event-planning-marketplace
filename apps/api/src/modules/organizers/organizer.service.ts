
import Organizer from './organizer.model.js';
import type { CreateOrganizerInput } from './organizer.validation.js';

export const createOrganizerProfile = async (
  userId: string,
  input: CreateOrganizerInput,
) => {
  const existingProfile = await Organizer.findOne({ userId });

  if (existingProfile) {
    throw new Error('Organizer profile already exists');
  }

  const profile = await Organizer.create({
    userId,
    ...input,
  });

  return profile;
};

export const getOrganizerProfile = async (userId: string) => {
  const profile = await Organizer.findOne({ userId }).populate(
    'userId',
    'fullName email mobile',
  );

  if (!profile) {
    throw new Error('Organizer profile not found');
  }

  return profile;
};

export const updateOrganizerProfile = async (
  userId: string,
  input: Partial<CreateOrganizerInput>,
) => {
  const profile = await Organizer.findOneAndUpdate(
    { userId },
    { $set: input },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!profile) {
    throw new Error('Organizer profile not found');
  }

  return profile;
};
