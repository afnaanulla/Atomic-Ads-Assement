import Joi from 'joi';
import { DeliveryType, Severity, VisibilityType } from '../types/enums';

export const createAlertSchema = Joi.object({
  title: Joi.string().min(1).max(200).required()
    .messages({
      'string.empty': 'Title is required',
      'string.max': 'Title must be less than 200 characters'
    }),
  
  message: Joi.string().min(1).max(2000).required()
    .messages({
      'string.empty': 'Message is required',
      'string.max': 'Message must be less than 2000 characters'
    }),
  
  severity: Joi.string().valid(...Object.values(Severity)).required()
    .messages({
      'any.only': 'Severity must be one of: info, warning, critical'
    }),
  
  deliveryTypes: Joi.array().items(
    Joi.string().valid(...Object.values(DeliveryType))
  ).min(1).default([DeliveryType.IN_APP])
    .messages({
      'array.min': 'At least one delivery type is required',
      'any.only': 'Delivery type must be one of: in-app, email, sms'
    }),
  
  reminderFrequencyHours: Joi.number().integer().min(1).max(24).default(2)
    .messages({
      'number.min': 'Reminder frequency must be at least 1 hour',
      'number.max': 'Reminder frequency must be at most 24 hours'
    }),
  
  startTime: Joi.date().default(() => new Date()),
  
  expiryTime: Joi.date().greater(Joi.ref('startTime')).optional()
    .messages({
      'date.greater': 'Expiry time must be after start time'
    }),
  
  visibilityType: Joi.string().valid(...Object.values(VisibilityType)).required()
    .messages({
      'any.only': 'Visibility type must be one of: organization, team, user'
    }),
  
  targetIds: Joi.array().items(Joi.string().min(1)).required()
    .when('visibilityType', {
      is: VisibilityType.ORGANIZATION,
      then: Joi.array().length(0).optional(),
      otherwise: Joi.array().min(1)
    })
    .messages({
      'array.min': 'Target IDs are required for team and user visibility types'
    }),
  
  remindersEnabled: Joi.boolean().default(true)
});

export const updateAlertSchema = Joi.object({
  title: Joi.string().min(1).max(200).optional(),
  message: Joi.string().min(1).max(2000).optional(),
  severity: Joi.string().valid(...Object.values(Severity)).optional(),
  deliveryTypes: Joi.array().items(
    Joi.string().valid(...Object.values(DeliveryType))
  ).min(1).optional(),
  reminderFrequencyHours: Joi.number().integer().min(1).max(24).optional(),
  startTime: Joi.date().optional(),
  expiryTime: Joi.date().optional(),
  visibilityType: Joi.string().valid(...Object.values(VisibilityType)).optional(),
  targetIds: Joi.array().items(Joi.string().min(1)).optional(),
  remindersEnabled: Joi.boolean().optional(),
  status: Joi.string().valid('active', 'expired', 'archived').optional()
}).min(1).messages({
  'object.min': 'At least one field must be provided for update'
});

export function validateCreateAlert(data: any) {
  const { error, value } = createAlertSchema.validate(data);
  if (error) {
    throw new Error(`Validation error: ${error.details[0].message}`);
  }
  return value;
}

export function validateUpdateAlert(data: any) {
  const { error, value } = updateAlertSchema.validate(data);
  if (error) {
    throw new Error(`Validation error: ${error.details[0].message}`);
  }
  return value;
}