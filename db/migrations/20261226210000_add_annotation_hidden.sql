-- +goose Up
-- NULL means the user made no choice: the song is then hidden if the user hides songs with one star.
alter table annotation add column hidden boolean;

-- +goose Down
alter table annotation drop column hidden;
