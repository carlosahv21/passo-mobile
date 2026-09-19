import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { BadgeItem } from './BadgeItem';
import { Badge } from '../../types/profile';
import { SectionHeader } from '../common/SectionHeader';

interface BadgeShowcaseProps {
    badges: Badge[];
    title?: string;
    actionText?: string;
    onActionPress?: () => void;
}

export const BadgeShowcase: React.FC<BadgeShowcaseProps> = ({ badges, title, actionText, onActionPress }) => {
    const { t } = useTranslation();

    return (
        <View style={styles.container}>
            <SectionHeader title={title ?? t('profile.achievements')} actionText={actionText} onActionPress={onActionPress} />
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {badges.map((badge) => (
                    <BadgeItem key={badge.id} badge={badge} />
                ))}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginTop: 22,
    },
    scrollContent: {
        paddingVertical: 10,
    }
});
